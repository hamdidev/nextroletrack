import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/drizzle/db";
import { jobs } from "@/drizzle/schemas/job-schema";
import { JobPriority, JobStatus } from "@/types";

const parseCsv = (text: string) => {
  const rows: string[][] = [];
  let current = "";
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(current);
      current = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        i += 1;
      }
      row.push(current);
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      current = "";
      continue;
    }

    current += char;
  }

  row.push(current);
  if (row.some((cell) => cell.length > 0)) {
    rows.push(row);
  }

  return rows;
};

const parseDate = (value: string | undefined) => {
  if (!value) return null;
  const num = Number(value);
  if (!Number.isNaN(num) && num > 0) {
    return new Date(num);
  }
  const dt = new Date(value);
  if (!Number.isNaN(dt.getTime())) return dt;
  return null;
};

const normalizeStatus = (value?: string) => {
  if (!value) return JobStatus.WISHLIST;
  const upper = value.toUpperCase();
  return (Object.values(JobStatus) as string[]).includes(upper)
    ? (upper as JobStatus)
    : JobStatus.WISHLIST;
};

const normalizePriority = (value?: string) => {
  if (!value) return JobPriority.MEDIUM;
  const match = Object.values(JobPriority).find(
    (p) => p.toLowerCase() === value.toLowerCase(),
  );
  return match ?? JobPriority.MEDIUM;
};

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const text = await file.text();
  const rows = parseCsv(text);
  if (rows.length < 2) {
    return NextResponse.json({ error: "No data rows found" }, { status: 400 });
  }

  const headers = rows[0].map((h) => h.trim());
  const dataRows = rows.slice(1);
  const created = [];

  for (const cells of dataRows) {
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = (cells[index] || "").trim();
    });

    const company = record.company || "";
    const title = record.title || "";
    if (!company || !title) continue;

    let techStack: string[] = [];
    if (record.techStack) {
      try {
        const parsed = JSON.parse(record.techStack);
        if (Array.isArray(parsed)) {
          techStack = parsed.filter((item) => typeof item === "string");
        } else {
          techStack = record.techStack
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
      } catch {
        techStack = record.techStack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const appliedDate = parseDate(record.appliedDate);
    const interviewDate = parseDate(record.interviewDate);
    const followUpDate = parseDate(record.followUpDate);
    const dateAdded = parseDate(record.dateAdded) ?? new Date();
    const lastUpdated = parseDate(record.lastUpdated) ?? new Date();

    created.push({
      userId: session.user.id,
      company,
      title,
      location: record.location || "Remote",
      salary: record.salary || null,
      status: normalizeStatus(record.status),
      priority: normalizePriority(record.priority),
      url: record.url || null,
      description: record.description || null,
      notes: record.notes || null,
      techStack,
      appliedDate,
      interviewDate,
      followUpDate,
      dateAdded,
      lastUpdated,
    });
  }

  if (created.length === 0) {
    return NextResponse.json({ error: "No valid rows to import" }, { status: 400 });
  }

  const inserted = await db.insert(jobs).values(created).returning();
  return NextResponse.json({ imported: inserted.length });
}
