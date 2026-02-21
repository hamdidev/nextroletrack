"use client";

import React, { useMemo } from "react";
import { Job } from "@/types";

type ReminderItem = {
  id: string;
  type: "Interview" | "Follow-up";
  title: string;
  company: string;
  date: number;
};

const formatDateTime = (timestamp: number) =>
  new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const RemindersPanel: React.FC<{ jobs: Job[] }> = ({ jobs }) => {
  const reminders = useMemo(() => {
    const upcoming: ReminderItem[] = [];
    const now = Date.now();
    const horizon = now + 1000 * 60 * 60 * 24 * 14; // 14 days

    for (const job of jobs) {
      if (job.interviewDate && job.interviewDate >= now && job.interviewDate <= horizon) {
        upcoming.push({
          id: `${job.id}-interview`,
          type: "Interview",
          title: job.title,
          company: job.company,
          date: job.interviewDate,
        });
      }
      if (job.followUpDate && job.followUpDate >= now && job.followUpDate <= horizon) {
        upcoming.push({
          id: `${job.id}-followup`,
          type: "Follow-up",
          title: job.title,
          company: job.company,
          date: job.followUpDate,
        });
      }
    }

    return upcoming.sort((a, b) => a.date - b.date).slice(0, 6);
  }, [jobs]);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">Reminders</h3>
        <span className="text-xs text-gray-400">Next 14 days</span>
      </div>
      {reminders.length === 0 ? (
        <div className="text-xs text-gray-500">
          No upcoming interviews or follow-ups.
        </div>
      ) : (
        <div className="space-y-2">
          {reminders.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2"
            >
              <div>
                <div className="text-xs font-semibold text-gray-800">
                  {item.type}: {item.title}
                </div>
                <div className="text-[11px] text-gray-500">{item.company}</div>
              </div>
              <div className="text-[11px] text-gray-600">
                {formatDateTime(item.date)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RemindersPanel;
