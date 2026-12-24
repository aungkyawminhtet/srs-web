"use client";

import React from "react";

interface ContentSummaryStatsProps {
  totalCount: number;
  pdfAndDocsCount: number;
  mediaCount: number;
}

export function ContentSummaryStats({
  totalCount,
  pdfAndDocsCount,
  mediaCount,
}: ContentSummaryStatsProps) {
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
          PDFs &amp; Worksheets
        </div>
        <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
          {pdfAndDocsCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Videos &amp; Visuals
        </div>
        <div className="text-2xl font-black text-amber-700 mt-1 font-display">
          {mediaCount}
        </div>
      </div>
    </div>
  );
}
