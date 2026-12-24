"use client";

import React from "react";
import { REPORT_KPI_CARDS } from "@/constants/admin/reports";

export function ReportsSummaryStats() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {REPORT_KPI_CARDS.map((card) => (
        <div
          key={card.key}
          className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {card.label}
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black mt-1 font-display ${card.valueClass}`}
          >
            {card.value}
          </div>
        </div>
      ))}
    </div>
  );
}
