"use client";

import React from "react";

interface AttendanceSummaryStatsProps {
  averageAttendancePercent: number;
  lessonNotesCompletePercent: number;
  reportsSharedCount: number;
  reportsOverdueCount: number;
}

export function AttendanceSummaryStats({
  averageAttendancePercent,
  lessonNotesCompletePercent,
  reportsSharedCount,
  reportsOverdueCount,
}: AttendanceSummaryStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Attendance (30d)
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#0A5C4C] mt-1 font-display">
          {averageAttendancePercent}%
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Lesson notes complete
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
          {lessonNotesCompletePercent}%
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Reports shared
        </div>
        <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
          {reportsSharedCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Reports overdue
        </div>
        <div className="text-2xl sm:text-3xl font-black text-rose-700 mt-1 font-display">
          {reportsOverdueCount}
        </div>
      </div>
    </div>
  );
}
