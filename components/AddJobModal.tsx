"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Job, JobStatus, JobPriority } from "../types";
import { X, Sparkles, Loader2 } from "./Icons";
import { parseJobDescription } from "../services/geminiService";

interface AddJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (job: Job) => void;
}

// Helper to get YYYY-MM-DD string for date inputs
const getTodayDateInputValue = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const AddJobModal: React.FC<AddJobModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [formData, setFormData] = useState<Partial<Job>>({
    status: JobStatus.WISHLIST,
    priority: JobPriority.MEDIUM,
    company: "",
    title: "",
    location: "",
    salary: "",
    url: "",
    description: "",
    techStack: [],
  });

  const [dateAppliedString, setDateAppliedString] = useState(
    getTodayDateInputValue(),
  );
  const [interviewDateString, setInterviewDateString] = useState("");
  const [followUpDateString, setFollowUpDateString] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [urlError, setUrlError] = useState("");
  const [dateError, setDateError] = useState("");

  const resetForm = useCallback(() => {
    setFormData({
      status: JobStatus.WISHLIST,
      priority: JobPriority.MEDIUM,
      company: "",
      title: "",
      location: "",
      salary: "",
      url: "",
      description: "",
      techStack: [],
    });

    setDateAppliedString(getTodayDateInputValue());
    setInterviewDateString("");
    setFollowUpDateString("");

    setUrlError("");
    setDateError("");
    setIsParsing(false);
  }, []);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      requestAnimationFrame(() => {
        resetForm();
      });
    }
  }, [isOpen]);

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

  const handleAIClick = async () => {
    if (!formData.description) return;
    setIsParsing(true);
    const parsed = await parseJobDescription(formData.description);
    if (parsed) {
      setFormData((prev) => ({
        ...prev,
        company: parsed.company || prev.company,
        title: parsed.title || prev.title,
        location: parsed.location || prev.location,
        salary: parsed.salary !== "Not specified" ? parsed.salary : prev.salary,
        techStack: parsed.techStack || [],
      }));
    }
    setIsParsing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent submission if URL is invalid
    if (formData.url && !/^https?:\/\//i.test(formData.url)) {
      setUrlError("Please enter a valid URL starting with http:// or https://");
      return;
    }

    if (!dateAppliedString) {
      setDateError("Date is required");
      return;
    }

    // Parse YYYY-MM-DD to timestamp (Local Time)
    let appliedDateTimestamp = Date.now();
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

    const newJob: Job = {
      id: crypto.randomUUID(),
      company: formData.company || "Unknown Company",
      title: formData.title || "Untitled Role",
      location: formData.location || "Remote",
      salary: formData.salary || "",
      status: formData.status as JobStatus,
      priority: (formData.priority as JobPriority) || JobPriority.MEDIUM,
      appliedDate: appliedDateTimestamp,
      interviewDate: interviewDateTimestamp,
      followUpDate: followUpDateTimestamp,
      url: formData.url,
      description: formData.description,
      dateAdded: Date.now(),
      lastUpdated: Date.now(),
      techStack: formData.techStack,
    };
    onAdd(newJob);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Add New Application
            </h2>
            <p className="text-sm text-gray-500">Track a new opportunity</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* AI Parser Section */}
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-indigo-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Smart Fill
              </label>
              <button
                type="button"
                onClick={handleAIClick}
                disabled={isParsing || !formData.description}
                className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isParsing ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                {isParsing ? "Analyzing..." : "Auto-fill from Description"}
              </button>
            </div>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Paste job description here to auto-fill details..."
              className="w-full text-sm p-3 border border-indigo-200 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white min-h-[100px]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Company
              </label>
              <input
                required
                type="text"
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. Acme Corp"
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
                value={formData.title}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. Senior Frontend Engineer"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. San Francisco / Remote"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Salary Range
              </label>
              <input
                type="text"
                name="salary"
                value={formData.salary}
                onChange={handleInputChange}
                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. $120k - $150k"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Job Link
              </label>
              <input
                type="url"
                name="url"
                value={formData.url}
                onChange={handleInputChange}
                className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${urlError ? "border-red-300 focus:border-red-500 focus:ring-red-200" : "border-gray-300"}`}
                placeholder="https://..."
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
                onChange={(e) => {
                  setDateAppliedString(e.target.value);
                  setDateError("");
                }}
                className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${dateError ? "border-red-300 focus:border-red-500 focus:ring-red-200" : "border-gray-300"}`}
              />
              {dateError && <p className="text-xs text-red-500">{dateError}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Interview Date (optional)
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
                Follow-up Reminder (optional)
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
              value={formData.techStack?.join(", ")}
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

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
            >
              Save Job
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddJobModal;
