"use client";

import React from "react";

interface SchedulingSummaryStatsProps {
  totalSchedules: number;
  uniqueProgramsCount: number;
  uniqueInstructorsCount: number;
  totalWeeklyHours: string;
}

export function SchedulingSummaryStats({
  totalSchedules,
  uniqueProgramsCount,
  uniqueInstructorsCount,
  totalWeeklyHours,
}: SchedulingSummaryStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Scheduled Classes
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
          {totalSchedules}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Programs Scheduled
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#0A5C4C] mt-1 font-display">
          {uniqueProgramsCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Active Instructors
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
          {uniqueInstructorsCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Weekly Hours
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
          {totalWeeklyHours}h
        </div>
      </div>
    </div>
  );
}
