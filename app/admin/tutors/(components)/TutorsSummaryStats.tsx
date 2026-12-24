"use client";

import React from "react";
import type { ProgramItem, TutorItem } from "@/lib/api/types";

interface TutorsSummaryStatsProps {
  tutors: TutorItem[];
  resolveTutorPrograms: (tutor: TutorItem) => ProgramItem[];
}

export function TutorsSummaryStats({
  tutors,
  resolveTutorPrograms,
}: TutorsSummaryStatsProps) {
  const activeCount = tutors.filter(
    (t) =>
      (t.status || (t.isActive === false ? "inactive" : "active")) === "active",
  ).length;

  const connectedProgramsCount = new Set(
    tutors.flatMap((t) => resolveTutorPrograms(t).map((p) => p._id)),
  ).size;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Total Instructors
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {tutors.length}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Active on Website
        </div>
        <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
          {activeCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Connected Programs
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {connectedProgramsCount}
        </div>
      </div>
    </div>
  );
}
