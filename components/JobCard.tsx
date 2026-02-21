"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Briefcase,
  ExternalLink,
  Trash2,
  Sparkles,
  Loader2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Plus,
  StickyNote,
  Save,
  Flag,
  Calendar,
  Pencil,
} from "./Icons";
import {
  generateInterviewPrep,
  generateFollowUpQuestions,
} from "../services/geminiService";
import { Job, JobPriority, JobStatus } from "@/types";

export interface VisibleFields {
  location: boolean;
  salary: boolean;
  techStack: boolean;
  description: boolean;
  appliedDate?: boolean;
}

interface JobCardProps {
  job: Job;
  onUpdateStatus: (id: string, status: JobStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onUpdatePriority: (id: string, priority: JobPriority) => void;
  onUpdateInterviewDate: (id: string, interviewDate?: number) => void;
  onEdit: (job: Job) => void;
  onDelete: (id: string) => void;
  visibleFields?: VisibleFields;
}

const statusColors = {
  [JobStatus.WISHLIST]: "bg-gray-100 text-gray-700 border-gray-200",
  [JobStatus.APPLIED]: "bg-blue-50 text-blue-700 border-blue-200",
  [JobStatus.INTERVIEW]: "bg-purple-50 text-purple-700 border-purple-200",
  [JobStatus.OFFER]: "bg-green-50 text-green-700 border-green-200",
  [JobStatus.REJECTED]: "bg-red-50 text-red-700 border-red-200",
};

const priorityColors = {
  [JobPriority.HIGH]: "border-l-4 border-l-red-500",
  [JobPriority.MEDIUM]: "border-l-4 border-l-yellow-500",
  [JobPriority.LOW]: "border-l-4 border-l-blue-400",
};

const priorityBadgeColors = {
  [JobPriority.HIGH]: "text-red-500 hover:bg-red-50",
  [JobPriority.MEDIUM]: "text-yellow-500 hover:bg-yellow-50",
  [JobPriority.LOW]: "text-gray-400 hover:bg-gray-100",
};

const JobCard: React.FC<JobCardProps> = ({
  job,
  onUpdateStatus,
  onUpdateNotes,
  onUpdatePriority,
  onUpdateInterviewDate,
  onEdit,
  onDelete,
  visibleFields = {
    location: true,
    salary: true,
    techStack: true,
    description: true,
    appliedDate: true,
  },
}) => {
  const [showPrep, setShowPrep] = useState(false);
  const [prepContent, setPrepContent] = useState<string>("");
  const [loadingPrep, setLoadingPrep] = useState(false);
  const [loadingFollowUp, setLoadingFollowUp] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [noteContent, setNoteContent] = useState(job.notes || "");
  const [showInterviewEditor, setShowInterviewEditor] = useState(false);
  const [interviewDateInput, setInterviewDateInput] = useState("");
  const [interviewDateError, setInterviewDateError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNoteContent(job.notes || "");
  }, [job.notes]);

  useEffect(() => {
    if (job.interviewDate) {
      const date = new Date(job.interviewDate);
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      const hh = String(date.getHours()).padStart(2, "0");
      const min = String(date.getMinutes()).padStart(2, "0");
      setInterviewDateInput(`${yyyy}-${mm}-${dd}T${hh}:${min}`);
    } else {
      setInterviewDateInput("");
    }
  }, [job.interviewDate]);

  const handlePrep = async () => {
    if (prepContent) {
      setShowPrep(true);
      return;
    }
    setLoadingPrep(true);
    setShowPrep(true);
    const content = await generateInterviewPrep(
      job.title,
      job.company,
      job.description || "",
      job.techStack || [],
    );
    setPrepContent(content);
    setLoadingPrep(false);
  };

  const handleFollowUp = async () => {
    setLoadingFollowUp(true);
    const followUpContent = await generateFollowUpQuestions(
      job.title,
      job.company,
      job.description || "",
    );
    setPrepContent((prev) =>
      prev ? `${prev}\n\nFollow-up Questions:\n${followUpContent}` : followUpContent,
    );
    setLoadingFollowUp(false);
    // Scroll to bottom after update
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleSaveNotes = () => {
    onUpdateNotes(job.id, noteContent);
    setShowNotes(false);
  };

  const handleSaveInterviewDate = () => {
    if (!interviewDateInput) {
      onUpdateInterviewDate(job.id, undefined);
      setShowInterviewEditor(false);
      setInterviewDateError("");
      return;
    }

    const parsed = new Date(interviewDateInput);
    if (isNaN(parsed.getTime())) {
      setInterviewDateError("Enter a valid date and time.");
      return;
    }
    onUpdateInterviewDate(job.id, parsed.getTime());
    setShowInterviewEditor(false);
    setInterviewDateError("");
  };

  const cyclePriority = (e: React.MouseEvent) => {
    e.stopPropagation();
    const current = job.priority || JobPriority.MEDIUM;
    let next = JobPriority.MEDIUM;
    if (current === JobPriority.LOW) next = JobPriority.MEDIUM;
    else if (current === JobPriority.MEDIUM) next = JobPriority.HIGH;
    else if (current === JobPriority.HIGH) next = JobPriority.LOW;

    onUpdatePriority(job.id, next);
  };

  const hasLongDescription = (job.description?.length || 0) > 120;
  const hasNotes = !!job.notes && job.notes.trim().length > 0;
  // Ensure priority has a fallback
  const priority = job.priority || JobPriority.MEDIUM;
  // Use dateAdded as fallback if appliedDate is missing (for legacy data)
  const displayDate = job.appliedDate || job.dateAdded;

  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-4 mb-3 flex flex-col gap-3 group relative ${priorityColors[priority]}`}
    >
      <div className="flex justify-between items-start">
        <div className="min-w-0 flex-1 mr-2">
          <h3
            className="font-semibold text-gray-900 leading-tight truncate"
            title={job.title}
          >
            {job.title}
          </h3>
          <p
            className="text-sm font-medium text-gray-600 truncate"
            title={job.company}
          >
            {job.company}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div
            className={`text-[10px] font-bold px-2 py-1 rounded-full border uppercase tracking-wide flex-shrink-0 ${statusColors[job.status]}`}
          >
            {job.status}
          </div>
          <button
            onClick={cyclePriority}
            className={`flex items-center gap-1 text-[10px] font-bold uppercase transition-colors p-1 rounded-md ${priorityBadgeColors[priority]}`}
            title="Click to cycle priority"
          >
            <Flag className="w-3 h-3 fill-current" />
            {priority}
          </button>
        </div>
      </div>

      <div className="space-y-1">
        {visibleFields.location && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
        )}
        {visibleFields.salary && job.salary && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{job.salary}</span>
          </div>
        )}
        {visibleFields.appliedDate && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              Applied:{" "}
              {new Date(displayDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </span>
          </div>
        )}
        {job.interviewDate && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0 text-purple-500" />
            <span>
              Interview:{" "}
              {new Date(job.interviewDate).toLocaleString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        )}
        {job.followUpDate && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0 text-amber-500" />
            <span>
              Follow-up:{" "}
              {new Date(job.followUpDate).toLocaleString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        )}
      </div>

      {/* Description Snippet */}
      {visibleFields.description && job.description && (
        <div className="mt-1">
          <p
            className={`text-xs text-gray-500 leading-relaxed ${isExpanded ? "" : "line-clamp-3"}`}
            style={{ whiteSpace: "pre-line" }}
          >
            {job.description}
          </p>
          {hasLongDescription && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 mt-1 focus:outline-none flex items-center gap-0.5"
            >
              {isExpanded ? (
                <>
                  Show Less <ChevronUp className="w-3 h-3" />
                </>
              ) : (
                <>
                  Read More <ChevronDown className="w-3 h-3" />
                </>
              )}
            </button>
          )}
        </div>
      )}

      {visibleFields.techStack && job.techStack && job.techStack.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {job.techStack.slice(0, 3).map((tech, i) => (
            <span
              key={i}
              className="px-1.5 py-0.5 bg-gray-50 text-gray-600 text-[10px] rounded border border-gray-100"
            >
              {tech}
            </span>
          ))}
          {job.techStack.length > 3 && (
            <span className="text-[10px] text-gray-400">
              +{job.techStack.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Read-only Notes Preview */}
      {!showNotes && hasNotes && (
        <div
          onClick={() => setShowNotes(true)}
          className="mt-2 p-2 bg-yellow-50/50 hover:bg-yellow-50 rounded-lg border border-yellow-100/50 hover:border-yellow-200 cursor-text transition-all group/notes"
          title="Click to edit notes"
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold text-yellow-800 uppercase flex items-center gap-1">
              <StickyNote className="w-3 h-3" /> Notes
            </span>
          </div>
          <p className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed">
            {job.notes}
          </p>
        </div>
      )}

      {/* Editable Notes Section */}
      {showNotes && (
        <div className="mt-2 p-2 bg-yellow-50 rounded-lg border border-yellow-100 animate-in fade-in slide-in-from-top-2 duration-200">
          <label className="text-[10px] font-bold text-yellow-800 mb-1 block uppercase">
            Notes
          </label>
          <textarea
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            className="w-full text-xs p-2 border border-yellow-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-yellow-500 min-h-[80px]"
            placeholder="Add your notes here (e.g. interview details, thoughts)..."
            autoFocus
          />
          <div className="flex justify-end mt-2 gap-2">
            <button
              onClick={() => setShowNotes(false)}
              className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveNotes}
              className="flex items-center gap-1 bg-yellow-600 hover:bg-yellow-700 text-white text-xs px-2 py-1 rounded shadow-sm transition-colors"
            >
              <Save className="w-3 h-3" /> Save
            </button>
          </div>
        </div>
      )}

      {/* Interview Date Editor */}
      {showInterviewEditor && (
        <div className="mt-2 p-2 bg-purple-50 rounded-lg border border-purple-100 animate-in fade-in slide-in-from-top-2 duration-200">
          <label className="text-[10px] font-bold text-purple-800 mb-1 block uppercase">
            Interview Date
          </label>
          <input
            type="datetime-local"
            value={interviewDateInput}
            onChange={(e) => {
              setInterviewDateInput(e.target.value);
              setInterviewDateError("");
            }}
            className={`w-full text-xs p-2 border rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-purple-500 ${interviewDateError ? "border-red-300" : "border-purple-200"}`}
          />
          {interviewDateError && (
            <p className="text-[10px] text-red-500 mt-1">{interviewDateError}</p>
          )}
          <div className="flex justify-end mt-2 gap-2">
            <button
              onClick={() => setShowInterviewEditor(false)}
              className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setInterviewDateInput("");
                onUpdateInterviewDate(job.id, undefined);
                setShowInterviewEditor(false);
              }}
              className="text-xs text-purple-700 hover:text-purple-900 px-2 py-1"
            >
              Clear
            </button>
            <button
              onClick={handleSaveInterviewDate}
              className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white text-xs px-2 py-1 rounded shadow-sm transition-colors"
            >
              <Save className="w-3 h-3" /> Save
            </button>
          </div>
        </div>
      )}

      <div className="pt-3 mt-1 border-t border-gray-100 flex flex-wrap justify-between items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex flex-wrap gap-2">
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
              title="View Job Post"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <button
            onClick={() => onEdit(job)}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
            title="Edit Job"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(job.id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`p-1.5 rounded-md transition-colors ${hasNotes || showNotes ? "text-yellow-600 bg-yellow-50 hover:bg-yellow-100" : "text-gray-400 hover:text-yellow-600 hover:bg-yellow-50"}`}
            title={hasNotes ? "Edit Notes" : "Add Notes"}
          >
            <StickyNote className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowInterviewEditor(!showInterviewEditor)}
            className={`p-1.5 rounded-md transition-colors ${job.interviewDate || showInterviewEditor ? "text-purple-600 bg-purple-50 hover:bg-purple-100" : "text-gray-400 hover:text-purple-600 hover:bg-purple-50"}`}
            title={job.interviewDate ? "Edit Interview Date" : "Set Interview Date"}
          >
            <Calendar className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrep}
            className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-md transition-colors"
            title="AI Interview Prep"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>

        <div className="relative group/move ml-auto">
          <button className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
            Move <ChevronRight className="w-3 h-3" />
          </button>
          <div className="absolute right-0 bottom-full mb-1 w-32 bg-white border border-gray-200 shadow-xl rounded-lg overflow-hidden hidden group-hover/move:block z-20">
            {Object.values(JobStatus).map((s) => (
              <button
                key={s}
                onClick={() => onUpdateStatus(job.id, s)}
                disabled={s === job.status}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-indigo-50 ${s === job.status ? "text-indigo-600 font-bold bg-indigo-50" : "text-gray-700"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Prep Modal Overlay */}
      {showPrep && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-purple-100 bg-purple-50 flex justify-between items-center flex-shrink-0">
              <h3 className="font-bold text-purple-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                Interview Coach: {job.company}
              </h3>
              <button
                onClick={() => setShowPrep(false)}
                className="text-purple-800 hover:bg-purple-100 rounded-full p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div ref={scrollRef} className="p-6 overflow-y-auto flex-1">
              {loadingPrep ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                  <p>Generating tailored interview questions...</p>
                </div>
              ) : (
                <div className="flex flex-col h-full">
                  <div className="prose prose-sm max-w-none prose-headings:text-purple-900 prose-li:text-gray-700 mb-6">
                    <div className="whitespace-pre-wrap">{prepContent}</div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-gray-100 flex justify-center">
                    <button
                      onClick={handleFollowUp}
                      disabled={loadingFollowUp}
                      className="flex items-center gap-2 bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {loadingFollowUp ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      Generate Follow-up Questions
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobCard;
