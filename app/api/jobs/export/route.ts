import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/drizzle/db";
import { jobs } from "@/drizzle/schemas/job-schema";

const escapeCsv = (value: string) => {
  if (value.includes('"') || value.includes(",") || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
};

const toCsv = (rows: typeof jobs.$inferSelect[]) => {
  const headers = [
    "id",
    "company",
    "title",
    "location",
    "salary",
    "status",
    "priority",
    "appliedDate",
    "interviewDate",
    "followUpDate",
    "url",
    "description",
    "notes",
    "techStack",
    "dateAdded",
    "lastUpdated",
  ];

  const lines = [headers.join(",")];

  for (const row of rows) {
    const values = [
      row.id,
      row.company,
      row.title,
      row.location,
      row.salary ?? "",
      row.status,
      row.priority,
      row.appliedDate ? row.appliedDate.toISOString() : "",
      row.interviewDate ? row.interviewDate.toISOString() : "",
      row.followUpDate ? row.followUpDate.toISOString() : "",
      row.url ?? "",
      row.description ?? "",
      row.notes ?? "",
      JSON.stringify(row.techStack ?? []),
      row.dateAdded.toISOString(),
      row.lastUpdated.toISOString(),
    ].map((val) => escapeCsv(String(val ?? "")));

    lines.push(values.join(","));
  }

  return lines.join("\n");
};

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

  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") || "csv").toLowerCase();

  if (format === "json") {
    return NextResponse.json({ jobs: rows });
  }

  const csv = toCsv(rows);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="jobs-export.csv"',
    },
  });
}
