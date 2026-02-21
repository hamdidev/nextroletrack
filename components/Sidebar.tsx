"use client";

import React from "react";
import { LayoutGrid, PieChart } from "./Icons";

interface SidebarProps {
  activeTab: "board" | "stats";
  setActiveTab: (tab: "board" | "stats") => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-20 h-full">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
          N
        </div>
        <span className="text-xl font-bold tracking-tight text-gray-900">
          NextRoleTrack
        </span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        <button
          onClick={() => setActiveTab("board")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === "board"
              ? "bg-indigo-50 text-indigo-700 font-medium"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          Board
        </button>
        <button
          onClick={() => setActiveTab("stats")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === "stats"
              ? "bg-indigo-50 text-indigo-700 font-medium"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          <PieChart className="w-5 h-5" />
          Insights
        </button>
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-indigo-600 rounded-xl p-4 text-white shadow-lg shadow-indigo-200">
          <h4 className="font-bold text-sm mb-1">Pro Tip</h4>
          <p className="text-xs text-indigo-100 opacity-90 leading-relaxed">
            Use the AI Smart Fill in the "Add Job" modal to instantly extract
            details from descriptions.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
