"use client";

import React from "react";

interface FamilyResourcesSummaryStatsProps {
  totalCount: number;
  publishedCount: number;
  draftCount: number;
}

export function FamilyResourcesSummaryStats({
  totalCount,
  publishedCount,
  draftCount,
}: FamilyResourcesSummaryStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Total Resources
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {totalCount}
        </div>
      </div>
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Published
        </div>
        <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
          {publishedCount}
        </div>
      </div>
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Drafts
        </div>
        <div className="text-2xl font-black text-slate-500 mt-1 font-display">
          {draftCount}
        </div>
      </div>
    </div>
  );
}
