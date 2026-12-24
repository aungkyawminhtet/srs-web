"use client";

import React from "react";

interface CommunicationsSummaryStatsProps {
  totalCount: number;
  deliveredCount: number;
  bouncedCount: number;
}

export function CommunicationsSummaryStats({
  totalCount,
  deliveredCount,
  bouncedCount,
}: CommunicationsSummaryStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Total Messages
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {totalCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Delivered
        </div>
        <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
          {deliveredCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Delivery Exceptions
        </div>
        <div className="text-2xl font-black text-rose-700 mt-1 font-display">
          {bouncedCount}
        </div>
      </div>
    </div>
  );
}
