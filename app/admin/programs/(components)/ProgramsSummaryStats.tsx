"use client";

import React from "react";
import type { AdminProgramRow } from "@/constants/admin/programs";

interface ProgramsSummaryStatsProps {
  programs: AdminProgramRow[];
}

export function ProgramsSummaryStats({ programs }: ProgramsSummaryStatsProps) {
  const publishedCount = programs.filter((p) => p.state === "Published").length;
  const connectedSubjectsCount = new Set(programs.map((p) => p.subject)).size;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          Total Programs
        </span>
        <div className="text-2xl font-black text-[#0B1E2B] font-display">
          {programs.length}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          Published
        </span>
        <div className="text-2xl font-black text-[#0A5C4C] font-display">
          {publishedCount}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          Connected Subjects
        </span>
        <div className="text-2xl font-black text-[#0B1E2B] font-display">
          {connectedSubjectsCount}
        </div>
      </div>
    </div>
  );
}
