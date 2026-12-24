"use client";

import React from "react";
import type { SubjectItem } from "@/lib/api/types";

interface SubjectsSummaryStatsProps {
  subjects: SubjectItem[];
}

export function SubjectsSummaryStats({ subjects }: SubjectsSummaryStatsProps) {
  const totalCount = subjects.length;
  const activeCount = subjects.filter((s) => s.status !== "archived").length;
  const categoriesCount = new Set(
    subjects.map((s) => s.category || "General"),
  ).size;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
          Total Subjects
        </span>
        <div className="text-2xl font-black text-slate-900 font-display">
          {totalCount}
        </div>
        <span className="text-xs text-slate-500 mt-1 block">
          Live in database
        </span>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
        <span className="text-[11px] font-bold text-teal-600 uppercase tracking-wider block mb-1">
          Active Disciplines
        </span>
        <div className="text-2xl font-black text-teal-800 font-display">
          {activeCount}
        </div>
        <span className="text-xs text-teal-600/80 mt-1 block">
          Available for enrollment
        </span>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
        <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block mb-1">
          Curriculum Categories
        </span>
        <div className="text-2xl font-black text-amber-900 font-display">
          {categoriesCount}
        </div>
        <span className="text-xs text-slate-500 mt-1 block">
          STEM, Humanities &amp; Tech
        </span>
      </div>
    </div>
  );
}
