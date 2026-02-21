import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as Partial<Job>;

  const updates: Partial<typeof jobs.$inferInsert> = {
    lastUpdated: new Date(),
  };

  if (body.company !== undefined) updates.company = body.company.trim();
  if (body.title !== undefined) updates.title = body.title.trim();
  if (body.location !== undefined) updates.location = body.location || "Remote";
  if (body.salary !== undefined) updates.salary = body.salary || null;
  if (body.status !== undefined) updates.status = body.status;
  if (body.priority !== undefined) updates.priority = body.priority;
  if (body.url !== undefined) updates.url = body.url || null;
  if (body.description !== undefined) updates.description = body.description || null;
  if (body.notes !== undefined) updates.notes = body.notes || null;
  if (body.techStack !== undefined) updates.techStack = body.techStack || [];
  if (body.appliedDate !== undefined) {
    updates.appliedDate = body.appliedDate
      ? new Date(body.appliedDate)
      : null;
  }
  if (body.interviewDate !== undefined) {
    updates.interviewDate = body.interviewDate
      ? new Date(body.interviewDate)
      : null;
  }
  if (body.followUpDate !== undefined) {
    updates.followUpDate = body.followUpDate
      ? new Date(body.followUpDate)
      : null;
  }

  const updated = await db
    .update(jobs)
    .set(updates)
    .where(and(eq(jobs.id, id), eq(jobs.userId, session.user.id)))
    .returning();

  if (updated.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ job: toJob(updated[0]) });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const deleted = await db
    .delete(jobs)
    .where(and(eq(jobs.id, id), eq(jobs.userId, session.user.id)))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
