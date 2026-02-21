"use client";

import React, { useMemo } from "react";
import { Job, JobStatus } from "@/types";

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfWeek = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7; // Monday as start
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - diff);
  return d;
};

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

const statusOrder: JobStatus[] = [
  JobStatus.WISHLIST,
  JobStatus.APPLIED,
  JobStatus.INTERVIEW,
  JobStatus.OFFER,
  JobStatus.REJECTED,
];

const statusLabels: Record<JobStatus, string> = {
  [JobStatus.WISHLIST]: "Wishlist",
  [JobStatus.APPLIED]: "Applied",
  [JobStatus.INTERVIEW]: "Interview",
  [JobStatus.OFFER]: "Offer",
  [JobStatus.REJECTED]: "Rejected",
};

const statusColors: Record<JobStatus, string> = {
  [JobStatus.WISHLIST]: "bg-gray-200",
  [JobStatus.APPLIED]: "bg-blue-400",
  [JobStatus.INTERVIEW]: "bg-purple-400",
  [JobStatus.OFFER]: "bg-green-400",
  [JobStatus.REJECTED]: "bg-red-400",
};

type StatsDashboardProps = {
  jobs: Job[];
};

const StatsDashboard: React.FC<StatsDashboardProps> = ({ jobs }) => {
  const now = new Date();

  const stats = useMemo(() => {
    const statusCounts: Record<JobStatus, number> = {
      [JobStatus.WISHLIST]: 0,
      [JobStatus.APPLIED]: 0,
      [JobStatus.INTERVIEW]: 0,
      [JobStatus.OFFER]: 0,
      [JobStatus.REJECTED]: 0,
    };

    let totalAgeDays = 0;
    let ageCount = 0;
    const techCounts = new Map<string, number>();
    const upcomingInterviews: Job[] = [];

    for (const job of jobs) {
      statusCounts[job.status] += 1;
      const baseDate = job.appliedDate || job.dateAdded;
      totalAgeDays += Math.max(0, Math.floor((Date.now() - baseDate) / DAY_MS));
      ageCount += 1;

      if (job.techStack) {
        for (const tech of job.techStack) {
          techCounts.set(tech, (techCounts.get(tech) || 0) + 1);
        }
      }

      if (job.interviewDate && job.interviewDate >= Date.now()) {
        upcomingInterviews.push(job);
      }
    }

    upcomingInterviews.sort((a, b) => (a.interviewDate || 0) - (b.interviewDate || 0));

    const total = jobs.length;
    const appliedTotal =
      statusCounts[JobStatus.APPLIED] +
      statusCounts[JobStatus.INTERVIEW] +
      statusCounts[JobStatus.OFFER] +
      statusCounts[JobStatus.REJECTED];
    const responseRate =
      appliedTotal > 0
        ? Math.round(
            ((statusCounts[JobStatus.INTERVIEW] + statusCounts[JobStatus.OFFER]) /
              appliedTotal) *
              100,
          )
        : 0;

    const winRateDenominator =
      statusCounts[JobStatus.OFFER] + statusCounts[JobStatus.REJECTED];
    const winRate =
      winRateDenominator > 0
        ? Math.round((statusCounts[JobStatus.OFFER] / winRateDenominator) * 100)
        : 0;

    const avgDaysSinceApplied = ageCount > 0 ? Math.round(totalAgeDays / ageCount) : 0;

    const topTech = Array.from(techCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tech, count]) => ({ tech, count }));

    return {
      statusCounts,
      total,
      active: total - statusCounts[JobStatus.REJECTED],
      responseRate,
      winRate,
      avgDaysSinceApplied,
      topTech,
      upcomingInterviews: upcomingInterviews.slice(0, 5),
    };
  }, [jobs]);

  const weeklyActivity = useMemo(() => {
    const weeks = Array.from({ length: 8 }, (_, index) => {
      const offsetWeeks = 7 - index;
      const start = startOfWeek(new Date(now.getTime() - offsetWeeks * 7 * DAY_MS));
      const end = new Date(start.getTime() + 7 * DAY_MS);
      const count = jobs.filter(
        (job) => job.dateAdded >= start.getTime() && job.dateAdded < end.getTime(),
      ).length;
      return { start, end, count };
    });

    const maxCount = Math.max(1, ...weeks.map((w) => w.count));
    return { weeks, maxCount };
  }, [jobs, now]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs uppercase tracking-wide text-gray-400">Total Jobs</div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <div className="text-xs text-gray-500 mt-1">
            Active: {stats.active}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs uppercase tracking-wide text-gray-400">
            Response Rate
          </div>
          <div className="text-2xl font-bold text-indigo-600">{stats.responseRate}%</div>
          <div className="text-xs text-gray-500 mt-1">
            Interviews + Offers vs Applied
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs uppercase tracking-wide text-gray-400">Win Rate</div>
          <div className="text-2xl font-bold text-green-600">{stats.winRate}%</div>
          <div className="text-xs text-gray-500 mt-1">
            Offers vs Rejections
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs uppercase tracking-wide text-gray-400">
            Avg Days Since Applied
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {stats.avgDaysSinceApplied}
          </div>
          <div className="text-xs text-gray-500 mt-1">Across all jobs</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Pipeline Breakdown</h3>
            <span className="text-xs text-gray-400">{stats.total} total</span>
          </div>
          <div className="space-y-3">
            {statusOrder.map((status) => {
              const count = stats.statusCounts[status];
              const percent = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div key={status} className="flex items-center gap-3">
                  <div className="w-24 text-xs text-gray-600">{statusLabels[status]}</div>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${statusColors[status]}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="w-16 text-xs text-gray-500 text-right">
                    {count} ({percent}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Top Tech</h3>
          {stats.topTech.length === 0 ? (
            <div className="text-xs text-gray-500">No tech stack data yet.</div>
          ) : (
            <div className="space-y-2">
              {stats.topTech.map((item) => (
                <div key={item.tech} className="flex items-center justify-between">
                  <span className="text-xs text-gray-700 truncate">{item.tech}</span>
                  <span className="text-xs text-gray-400">{item.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5 xl:col-span-2">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Weekly Activity</h3>
          <div className="grid grid-cols-8 gap-3 items-end h-40">
            {weeklyActivity.weeks.map((week) => {
              const height = Math.max(8, Math.round((week.count / weeklyActivity.maxCount) * 100));
              return (
                <div key={week.start.toISOString()} className="flex flex-col items-center gap-2">
                  <div
                    className="w-6 bg-indigo-500 rounded-full"
                    style={{ height: `${height}%` }}
                    title={`${week.count} added`}
                  />
                  <div className="text-[10px] text-gray-400 text-center">
                    {formatDate(week.start)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Upcoming Interviews
          </h3>
          {stats.upcomingInterviews.length === 0 ? (
            <div className="text-xs text-gray-500">No upcoming interviews.</div>
          ) : (
            <div className="space-y-3">
              {stats.upcomingInterviews.map((job) => (
                <div key={job.id} className="flex flex-col">
                  <span className="text-xs font-semibold text-gray-900">
                    {job.title}
                  </span>
                  <span className="text-[11px] text-gray-500">
                    {job.company} •{" "}
                    {new Date(job.interviewDate || 0).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
