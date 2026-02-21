"use client";

import AddJobModal from "@/components/AddJobModal";
import EditJobModal from "@/components/EditJobModal";
import JobBoard from "@/components/JobBoard";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import StatsDashboard from "@/components/StatsDashboard";
import RemindersPanel from "@/components/RemindersPanel";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Job } from "@/types";
import { JobPriority, JobStatus } from "@/types";

type Session = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
} | null;

export default function DashboardClient({ session }: { session: Session }) {
  const [isJobsLoading, setIsJobsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [jobToEdit, setJobToEdit] = useState<Job | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeTab, setActiveTab] = useState<"board" | "stats">("board");
  const loadJobsRequestId = useRef(0);
  const touchStartX = useRef<number | null>(null);

  const loadJobs = useCallback(async () => {
    setIsJobsLoading(true);
    const requestId = ++loadJobsRequestId.current;
    try {
      const res = await fetch("/api/jobs", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load jobs");
      }
      const data = (await res.json()) as { jobs: Job[] };
      if (requestId === loadJobsRequestId.current) {
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load jobs");
    } finally {
      if (requestId === loadJobsRequestId.current) {
        setIsJobsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (jobs.length === 0) return;
    const now = Date.now();
    const soon = now + 1000 * 60 * 60 * 24; // 24 hours
    const seenKey = "nextroletrack-reminders";
    const seenRaw = localStorage.getItem(seenKey);
    const seen = new Set<string>(seenRaw ? JSON.parse(seenRaw) : []);
    let updated = false;

    const notify = (id: string, label: string, title: string, date: number) => {
      if (seen.has(id)) return;
      toast(`${label} reminder`, {
        description: `${title} • ${new Date(date).toLocaleString()}`,
      });
      seen.add(id);
      updated = true;
    };

    jobs.forEach((job) => {
      if (job.interviewDate && job.interviewDate >= now && job.interviewDate <= soon) {
        notify(`${job.id}-interview-${job.interviewDate}`, "Interview", job.title, job.interviewDate);
      }
      if (job.followUpDate && job.followUpDate >= now && job.followUpDate <= soon) {
        notify(`${job.id}-followup-${job.followUpDate}`, "Follow-up", job.title, job.followUpDate);
      }
    });

    if (updated) {
      localStorage.setItem(seenKey, JSON.stringify(Array.from(seen)));
    }
  }, [jobs]);

  useEffect(() => {
    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      touchStartX.current = event.touches[0].clientX;
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (touchStartX.current === null) return;
      const touchEndX = event.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = touchEndX - touchStartX.current;
      const threshold = 80;

      if (delta > threshold && !isSidebarOpen) {
        setIsSidebarOpen(true);
      } else if (delta < -threshold && isSidebarOpen) {
        setIsSidebarOpen(false);
      }

      touchStartX.current = null;
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    if (isSidebarOpen) {
      setIsSidebarOpen(false);
    }
  }, [activeTab]);

  const createJob = async (job: Job) => {
    // Invalidate any in-flight loadJobs request to avoid stale overwrites
    loadJobsRequestId.current += 1;
    const optimisticJob: Job = {
      ...job,
      dateAdded: job.dateAdded || Date.now(),
      lastUpdated: job.lastUpdated || Date.now(),
    };
    setJobs((prev) => [optimisticJob, ...prev]);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job),
      });
      if (!res.ok) {
        throw new Error("Failed to create job");
      }
      const data = (await res.json()) as { job: Job };
      setJobs((prev) => {
        const exists = prev.some((item) => item.id === optimisticJob.id);
        if (!exists) return [data.job, ...prev];
        return prev.map((item) =>
          item.id === optimisticJob.id ? data.job : item,
        );
      });
      toast.success("Job added");
    } catch (error) {
      console.error(error);
      setJobs((prev) => prev.filter((item) => item.id !== optimisticJob.id));
      toast.error("Failed to add job");
    }
  };

  const updateJob = async (id: string, patch: Partial<Job>) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === id
          ? {
              ...job,
              ...patch,
              lastUpdated: Date.now(),
            }
          : job,
      ),
    );

    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        throw new Error("Failed to update job");
      }
      const data = (await res.json()) as { job: Job };
      setJobs((prev) => prev.map((job) => (job.id === id ? data.job : job)));
    } catch (error) {
      console.error(error);
      toast.error("Failed to update job");
      void loadJobs();
    }
  };

  const updateJobStatus = (id: string, status: JobStatus) =>
    updateJob(id, { status });

  const updateJobNotes = (id: string, notes: string) =>
    updateJob(id, { notes });

  const updateJobPriority = (id: string, priority: JobPriority) =>
    updateJob(id, { priority });

  const updateJobInterviewDate = (id: string, interviewDate?: number) =>
    updateJob(id, { interviewDate });

  const handleEditJob = (job: Job) => {
    setJobToEdit(job);
    setIsEditModalOpen(true);
  };

  const deleteJob = async (id: string) => {
    const previous = jobs;
    setJobs((prev) => prev.filter((job) => job.id !== id));
    try {
      const res = await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Failed to delete job");
      }
      toast.success("Job deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete job");
      setJobs(previous);
    }
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] text-gray-800 font-sans overflow-hidden">
      <div className="hidden lg:flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        >
          <div
            className="h-full w-64 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab);
                setIsSidebarOpen(false);
              }}
            />
          </div>
        </div>
      )}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative p-6">
        <Navbar
          activeTab={activeTab}
          onOpenAddJob={() => setIsModalOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen(true)}
          session={session}
        />

        <div className="flex-1 overflow-auto p-0 relative">
          {isJobsLoading ? (
            <div className="h-full flex items-center justify-center text-gray-400 gap-2">
              <div className="w-6 h-6 animate-spin rounded-full border-2 border-gray-300 border-t-gray-500" />
              <span>Syncing jobs...</span>
            </div>
          ) : activeTab === "board" ? (
            <div className="h-full p-6">
              <RemindersPanel jobs={jobs} />
              <JobBoard
                jobs={jobs}
                onUpdateStatus={updateJobStatus}
                onUpdateNotes={updateJobNotes}
                onUpdatePriority={updateJobPriority}
                onUpdateInterviewDate={updateJobInterviewDate}
                onEdit={handleEditJob}
                onDelete={deleteJob}
              />
            </div>
          ) : (
            <div className="h-full overflow-y-auto p-6">
              <StatsDashboard jobs={jobs} />
            </div>
          )}
        </div>
      </main>

      <AddJobModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={createJob}
      />
      <EditJobModal
        isOpen={isEditModalOpen}
        job={jobToEdit}
        onClose={() => {
          setIsEditModalOpen(false);
          setJobToEdit(null);
        }}
        onUpdate={(id, patch) => updateJob(id, patch)}
      />
    </div>
  );
}
