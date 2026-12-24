"use client";

import React from "react";
import { SCHEDULE_PAGE_HEADER } from "@/constants/dashboard/schedule";

export function ScheduleHeader() {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {SCHEDULE_PAGE_HEADER.title}
      </h1>

      <button
        type="button"
        onClick={() => window.print()}
        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-2xs cursor-pointer shrink-0 print:hidden"
      >
        {SCHEDULE_PAGE_HEADER.exportLabel}
      </button>
    </div>
  );
}
