"use client";

import React, { useMemo, useState, useEffect } from "react";
import { Search, ListFilter, Eye, Filter } from "./Icons";
import { Job, JobPriority, JobStatus } from "@/types";
import JobCard, { VisibleFields } from "./JobCard";

interface JobBoardProps {
  jobs: Job[];
  onUpdateStatus: (id: string, status: JobStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onUpdatePriority: (id: string, priority: JobPriority) => void;
  onUpdateInterviewDate: (id: string, interviewDate?: number) => void;
  onEdit: (job: Job) => void;
  onDelete: (id: string) => void;
}

type SortOption = "newest" | "oldest" | "company_asc" | "company_desc";

const JobBoard: React.FC<JobBoardProps> = ({
  jobs,
  onUpdateStatus,
  onUpdateNotes,
  onUpdatePriority,
  onUpdateInterviewDate,
  onEdit,
  onDelete,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [visibleFields, setVisibleFields] = useState<VisibleFields>({
    location: true,
    salary: true,
    techStack: true,
    description: true,
    appliedDate: true,
  });
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("#view-menu-container")) {
        setIsViewMenuOpen(false);
      }
      if (!target.closest("#filter-menu-container")) {
        setIsFilterMenuOpen(false);
      }
    };
    // Use mousedown to detect outside clicks, but ensure we don't block interactions
    if (isViewMenuOpen || isFilterMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isViewMenuOpen, isFilterMenuOpen]);

  // Extract unique tech stack options from all jobs
  const availableTech = useMemo(() => {
    const techSet = new Set<string>();
    jobs.forEach((job) => {
      job.techStack?.forEach((t) => techSet.add(t));
    });
    return Array.from(techSet).sort((a, b) => a.localeCompare(b));
  }, [jobs]);

  const filteredAndSortedJobs = useMemo(() => {
    // 1. Filter by Search Query
    let result = jobs.filter(
      (j) =>
        j.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        j.title.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    // 2. Filter by Tech Stack
    if (selectedTech.length > 0) {
      result = result.filter((job) =>
        job.techStack?.some((t) => selectedTech.includes(t)),
      );
    }

    // 3. Sort
    result.sort((a, b) => {
      switch (sortOption) {
        case "newest":
          return b.dateAdded - a.dateAdded;
        case "oldest":
          return a.dateAdded - b.dateAdded;
        case "company_asc":
          return a.company.localeCompare(b.company);
        case "company_desc":
          return b.company.localeCompare(a.company);
        default:
          return 0;
      }
    });

    return result;
  }, [jobs, searchQuery, sortOption, selectedTech]);

  const columns = useMemo(() => {
    const cols: Record<JobStatus, Job[]> = {
      [JobStatus.WISHLIST]: [],
      [JobStatus.APPLIED]: [],
      [JobStatus.INTERVIEW]: [],
      [JobStatus.OFFER]: [],
      [JobStatus.REJECTED]: [],
    };
    filteredAndSortedJobs.forEach((job) => {
      if (cols[job.status]) {
        cols[job.status].push(job);
      }
    });
    return cols;
  }, [filteredAndSortedJobs]);


  const columnConfig = {
    [JobStatus.WISHLIST]: {
      title: "Wishlist",
      border: "border-t-gray-400",
      bg: "bg-gray-50",
    },
    [JobStatus.APPLIED]: {
      title: "Applied",
      border: "border-t-blue-500",
      bg: "bg-blue-50/30",
    },
    [JobStatus.INTERVIEW]: {
      title: "Interview",
      border: "border-t-purple-500",
      bg: "bg-purple-50/30",
    },
    [JobStatus.OFFER]: {
      title: "Offer",
      border: "border-t-green-500",
      bg: "bg-green-50/30",
    },
    [JobStatus.REJECTED]: {
      title: "Rejected",
      border: "border-t-red-500",
      bg: "bg-red-50/30",
    },
  };

  const toggleField = (field: keyof VisibleFields) => {
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const toggleTechFilter = (tech: string) => {
    setSelectedTech((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech],
    );
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar - Hidden on mobile, shown on lg screens */}
      <div className="hidden lg:flex flex-col sm:flex-row justify-between items-center gap-4 mb-4 flex-shrink-0">
        <div className="relative w-full sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto z-50">
          {/* Tech Stack Filter */}
          <div id="filter-menu-container" className="relative">
            <button
              onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
              className={`flex items-center gap-2 px-3 py-2 bg-white border rounded-lg text-sm transition-colors ${isFilterMenuOpen || selectedTech.length > 0 ? "border-indigo-500 text-indigo-600 ring-1 ring-indigo-500" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Stack</span>
              {selectedTech.length > 0 && (
                <span className="ml-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {selectedTech.length}
                </span>
              )}
            </button>

            {isFilterMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-100 flex flex-col max-h-[400px]">
                <div className="px-3 py-2 border-b border-gray-50 flex justify-between items-center bg-gray-50 rounded-t-lg">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Filter by Tech
                  </span>
                  {selectedTech.length > 0 && (
                    <button
                      onClick={() => setSelectedTech([])}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="p-1 overflow-y-auto custom-scrollbar">
                  {availableTech.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-gray-400 text-center italic">
                      No tech stack data found
                    </div>
                  ) : (
                    availableTech.map((tech) => (
                      <label
                        key={tech}
                        className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer group select-none"
                      >
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${selectedTech.includes(tech) ? "bg-indigo-600 border-indigo-600" : "border-gray-300 bg-white"}`}
                        >
                          {selectedTech.includes(tech) && (
                            <svg
                              className="w-3 h-3 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedTech.includes(tech)}
                          onChange={() => toggleTechFilter(tech)}
                          className="hidden"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-gray-900 truncate">
                          {tech}
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* View Options */}
          <div id="view-menu-container" className="relative">
            <button
              onClick={() => setIsViewMenuOpen(!isViewMenuOpen)}
              className={`flex items-center gap-2 px-3 py-2 bg-white border rounded-lg text-sm transition-colors ${isViewMenuOpen ? "border-indigo-500 text-indigo-600 ring-1 ring-indigo-500" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">View</span>
            </button>

            {isViewMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 border-b border-gray-50">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Visible Details
                  </span>
                </div>
                <div className="p-1">
                  {Object.keys(visibleFields).map((key) => {
                    const fieldKey = key as keyof VisibleFields;
                    const label =
                      key === "techStack"
                        ? "Tech Stack"
                        : key === "appliedDate"
                          ? "Applied Date"
                          : key.charAt(0).toUpperCase() + key.slice(1);
                    return (
                      <label
                        key={key}
                        className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer group select-none"
                      >
                        <div
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${visibleFields[fieldKey] ? "bg-indigo-600 border-indigo-600" : "border-gray-300 bg-white"}`}
                        >
                          {visibleFields[fieldKey] && (
                            <svg
                              className="w-3 h-3 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={visibleFields[fieldKey]}
                          onChange={() => toggleField(fieldKey)}
                          className="hidden"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-gray-900">
                          {label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="h-8 w-px bg-gray-200 mx-1"></div>

          {/* Sort Options */}
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600">
            <ListFilter className="w-4 h-4" />
            <span className="hidden sm:inline">Sort:</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="bg-transparent font-medium text-gray-800 outline-none cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="company_asc">Company (A-Z)</option>
              <option value="company_desc">Company (Z-A)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
        <div className="h-full overflow-x-auto">
          <div className="flex flex-col lg:flex-row gap-4 lg:min-w-[1200px]">
            {(Object.keys(columns) as JobStatus[]).map((status) => (
              <div
                key={status}
                className={`lg:flex-1 w-full lg:min-w-[280px] flex flex-col rounded-xl ${columnConfig[status].bg} p-2`}
              >
              <div
                className={`flex items-center justify-between p-3 mb-2 bg-white rounded-lg shadow-sm border-t-4 ${columnConfig[status].border}`}
              >
                <h3 className="font-bold text-gray-700 text-sm">
                  {columnConfig[status].title}
                </h3>
                <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">
                  {columns[status].length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto px-1 no-scrollbar">
                {columns[status].length === 0 ? (
                  <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg text-xs text-gray-400 italic">
                    {searchQuery || selectedTech.length > 0
                      ? "No matches"
                      : "No jobs"}
                  </div>
                ) : (
                  columns[status].map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      onUpdateStatus={onUpdateStatus}
                      onUpdateNotes={onUpdateNotes}
                      onUpdatePriority={onUpdatePriority}
                      onUpdateInterviewDate={onUpdateInterviewDate}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      visibleFields={visibleFields}
                    />
                  ))
                )}
              </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobBoard;
