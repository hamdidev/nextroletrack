import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/drizzle/db";
import { jobs } from "@/drizzle/schemas/job-schema";
import type { Job } from "@/types";
import { JobStatus, JobPriority } from "@/types";

const toJob = (row: typeof jobs.$inferSelect): Job => ({
  id: row.id,
  company: row.company,
  title: row.title,
  location: row.location,
  salary: row.salary ?? "",
  status: row.status as JobStatus,
  priority: row.priority as JobPriority,
  appliedDate: (row.appliedDate ?? row.dateAdded).getTime(),
  url: row.url ?? undefined,
  description: row.description ?? undefined,
  dateAdded: row.dateAdded.getTime(),
  lastUpdated: row.lastUpdated.getTime(),
  notes: row.notes ?? undefined,
  techStack: row.techStack ?? [],
  interviewDate: row.interviewDate ? row.interviewDate.getTime() : undefined,
  followUpDate: row.followUpDate ? row.followUpDate.getTime() : undefined,
});

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(jobs)
    .where(eq(jobs.userId, session.user.id))
    .orderBy(desc(jobs.dateAdded));

  return NextResponse.json({ jobs: rows.map(toJob) });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as Partial<Job>;
  const now = new Date();

  const company = (body.company || "").trim();
  const title = (body.title || "").trim();

  if (!company || !title) {
    return NextResponse.json(
      { error: "Company and title are required" },
      { status: 400 },
    );
  }

  const inserted = await db
    .insert(jobs)
    .values({
      id: body.id,
      userId: session.user.id,
      company,
      title,
      location: body.location || "Remote",
      salary: body.salary || null,
      status: body.status || "WISHLIST",
      priority: body.priority || "Medium",
      url: body.url || null,
      description: body.description || null,
      notes: body.notes || null,
      techStack: body.techStack || [],
      appliedDate: body.appliedDate ? new Date(body.appliedDate) : null,
      interviewDate: body.interviewDate ? new Date(body.interviewDate) : null,
      followUpDate: body.followUpDate ? new Date(body.followUpDate) : null,
      dateAdded: body.dateAdded ? new Date(body.dateAdded) : now,
      lastUpdated: now,
    })
    .returning();

  const row = inserted[0];
  return NextResponse.json({ job: toJob(row) }, { status: 201 });
}
