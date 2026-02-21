export enum JobStatus {
  WISHLIST = "WISHLIST",
  APPLIED = "APPLIED",
  INTERVIEW = "INTERVIEW",
  OFFER = "OFFER",
  REJECTED = "REJECTED",
}

export enum JobPriority {
  HIGH = "High",
  MEDIUM = "Medium",
  LOW = "Low",
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Job {
  id: string;
  company: string;
  title: string;
  location: string;
  salary: string;
  status: JobStatus;
  priority: JobPriority;
  appliedDate: number;
  url?: string;
  description?: string;
  dateAdded: number;
  lastUpdated: number;
  notes?: string;
  techStack?: string[];
  interviewDate?: number;
  followUpDate?: number;
}

export interface JobStats {
  total: number;
  active: number;
  interviews: number;
  offers: number;
}

export interface AIParsedJob {
  company: string;
  title: string;
  location: string;
  salary: string;
  techStack: string[];
}
