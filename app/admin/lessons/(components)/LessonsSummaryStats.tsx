"use client";

import React from "react";
import type { ScheduleItem } from "@/lib/api/types";

interface LessonsSummaryStatsProps {
  lessons: ScheduleItem[];
}

export function LessonsSummaryStats({ lessons }: LessonsSummaryStatsProps) {
  const lecturesCount = lessons.filter((l) => l.teachingType === "LECT").length;
  const labsCount = lessons.filter((l) => l.teachingType === "LAB").length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Total Lessons
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {lessons.length}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Lectures
        </div>
        <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
          {lecturesCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Lab / Practical
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {labsCount}
        </div>
      </div>
    </div>
  );
}
