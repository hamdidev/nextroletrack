import { pgTable, text, timestamp, uuid, pgEnum } from "drizzle-orm/pg-core";

export const jobStatusEnum = pgEnum("job_status", [
  "WISHLIST",
  "APPLIED",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
]);

export const jobPriorityEnum = pgEnum("job_priority", [
  "High",
  "Medium",
  "Low",
]);

export const jobs = pgTable("jobs", {
  id: uuid("id").defaultRandom().primaryKey(),

  // Maps to the authenticated user's ID (e.g., from Supabase Auth or Better Auth)
  userId: text("user_id").notNull(),

  company: text("company").notNull(),
  title: text("title").notNull(),
  location: text("location").default("Remote").notNull(),
  salary: text("salary"),

  status: jobStatusEnum("status").default("WISHLIST").notNull(),
  priority: jobPriorityEnum("priority").default("Medium").notNull(),

  url: text("url"),
  description: text("description"),
  notes: text("notes"),

  // Postgres-specific array type for tech stack tags
  techStack: text("tech_stack").array(),

  // Timestamps
  appliedDate: timestamp("applied_date"),
  interviewDate: timestamp("interview_date"),
  followUpDate: timestamp("follow_up_date"),
  dateAdded: timestamp("date_added").defaultNow().notNull(),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});
