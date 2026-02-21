"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Job, JobPriority, JobStatus } from "@/types";
import { X, Save } from "./Icons";

type EditJobModalProps = {
  isOpen: boolean;
  job: Job | null;
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<Job>) => void;
};

const toDateInput = (timestamp: number) => {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toDateTimeInput = (timestamp: number) => {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hour = String(d.getHours()).padStart(2, "0");
  const minute = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hour}:${minute}`;
};

const EditJobModal: React.FC<EditJobModalProps> = ({
  isOpen,
  job,
  onClose,
  onUpdate,
}) => {
  const [formData, setFormData] = useState<Partial<Job>>({});
  const [dateAppliedString, setDateAppliedString] = useState("");
  const [interviewDateString, setInterviewDateString] = useState("");
  const [followUpDateString, setFollowUpDateString] = useState("");
  const [urlError, setUrlError] = useState("");

  const techStackInput = useMemo(
    () => (formData.techStack || []).join(", "),
    [formData.techStack],
  );

  useEffect(() => {
    if (isOpen && job) {
      requestAnimationFrame(() => {
        setFormData({
          company: job.company,
          title: job.title,
          location: job.location,
          salary: job.salary,
          status: job.status,
          priority: job.priority,
          url: job.url || "",
          description: job.description || "",
          techStack: job.techStack || [],
          notes: job.notes || "",
        });
        setDateAppliedString(toDateInput(job.appliedDate || job.dateAdded));
        setInterviewDateString(
          job.interviewDate ? toDateTimeInput(job.interviewDate) : "",
        );
        setFollowUpDateString(
          job.followUpDate ? toDateTimeInput(job.followUpDate) : "",
        );
        setUrlError("");
      });
    }
  }, [isOpen, job]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "url") {
      if (value && !/^https?:\/\//i.test(value)) {
        setUrlError("URL must start with http:// or https://");
      } else {
        setUrlError("");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;

    if (formData.url && !/^https?:\/\//i.test(formData.url)) {
      setUrlError("Please enter a valid URL starting with http:// or https://");
      return;
    }

    let appliedDateTimestamp = job.appliedDate || job.dateAdded;
    if (dateAppliedString) {
      const [year, month, day] = dateAppliedString.split("-").map(Number);
      const dateObj = new Date(year, month - 1, day);
      if (!isNaN(dateObj.getTime())) {
        appliedDateTimestamp = dateObj.getTime();
      }
    }

    let interviewDateTimestamp: number | undefined;
    if (interviewDateString) {
      const interviewDateObj = new Date(interviewDateString);
      if (!isNaN(interviewDateObj.getTime())) {
        interviewDateTimestamp = interviewDateObj.getTime();
      }
    }

    let followUpDateTimestamp: number | undefined;
    if (followUpDateString) {
      const followUpDateObj = new Date(followUpDateString);
      if (!isNaN(followUpDateObj.getTime())) {
        followUpDateTimestamp = followUpDateObj.getTime();
      }
    }

    const patch: Partial<Job> = {
      company: (formData.company || "").trim(),
      title: (formData.title || "").trim(),
      location: (formData.location || "").trim() || "Remote",
      salary: formData.salary || "",
      status: formData.status as JobStatus,
      priority: (formData.priority as JobPriority) || JobPriority.MEDIUM,
      url: formData.url || undefined,
      description: formData.description || undefined,
      notes: formData.notes || undefined,
      techStack: formData.techStack || [],
      appliedDate: appliedDateTimestamp,
      interviewDate: interviewDateTimestamp,
      followUpDate: followUpDateTimestamp,
    };

    onUpdate(job.id, patch);
    onClose();
  };

  if (!isOpen || !job) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Edit Job</h2>
            <p className="text-sm text-gray-500">
              Update details for {job.company}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Company</label>
              <input
                required
                type="text"
                name="company"
                value={formData.company || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Role Title
              </label>
              <input
                required
                type="text"
                name="title"
                value={formData.title || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Salary Range
              </label>
              <input
                type="text"
                name="salary"
                value={formData.salary || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Job Link
              </label>
              <input
                type="url"
                name="url"
                value={formData.url || ""}
                onChange={handleInputChange}
                className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${urlError ? "border-red-300 focus:border-red-500 focus:ring-red-200" : "border-gray-300"}`}
              />
              {urlError && <p className="text-xs text-red-500">{urlError}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Date Applied
              </label>
              <input
                type="date"
                value={dateAppliedString}
                onChange={(e) => setDateAppliedString(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Interview Date
              </label>
              <input
                type="datetime-local"
                value={interviewDateString}
                onChange={(e) => setInterviewDateString(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Follow-up Reminder
              </label>
              <input
                type="datetime-local"
                value={followUpDateString}
                onChange={(e) => setFollowUpDateString(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-gray-700">
                Status & Priority
              </label>
              <div className="flex gap-2">
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                  {Object.values(JobStatus).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                  {Object.values(JobPriority).map((p) => (
                    <option key={p} value={p}>
                      {p} Priority
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Tech Stack (Comma separated)
            </label>
            <input
              type="text"
              value={techStackInput}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  techStack: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                }))
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="React, Node.js, TypeScript..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description || ""}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none min-h-[120px]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Notes</label>
            <textarea
              name="notes"
              value={formData.notes || ""}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditJobModal;
