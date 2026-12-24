"use client";

import React from "react";
import { CalendarRange, Plus, Table2 } from "lucide-react";

interface SchedulingHeaderProps {
  viewMode: "table" | "timetable";
  onViewModeChange: (mode: "table" | "timetable") => void;
  onCreateClick: () => void;
}

export function SchedulingHeader({
  viewMode,
  onViewModeChange,
  onCreateClick,
}: SchedulingHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Schedule Management
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Create and manage weekly class timetables linked to Programs. Enrolled
          students see their program schedules automatically.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => onViewModeChange("table")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              viewMode === "table"
                ? "bg-[#0A5C4C] text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("timetable")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              viewMode === "timetable"
                ? "bg-[#0A5C4C] text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Timetable</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onCreateClick}
          className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Class Schedule</span>
        </button>
      </div>
    </div>
  );
}
