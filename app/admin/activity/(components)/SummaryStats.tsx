"use client";

import React from "react";

interface ActivitySummaryStatsProps {
  totalCount: number;
  positiveCount: number;
  negativeCount: number;
}

export function ActivitySummaryStats({
  totalCount,
  positiveCount,
  negativeCount,
}: ActivitySummaryStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Total Events
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {totalCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Approvals &amp; Updates
        </div>
        <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
          {positiveCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Rejected / Deleted
        </div>
        <div className="text-2xl font-black text-rose-700 mt-1 font-display">
          {negativeCount}
        </div>
      </div>
    </div>
  );
}
