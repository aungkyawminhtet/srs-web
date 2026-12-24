"use client";

import React from "react";
import { CONSULTATION_LABELS } from "@/constants/admin/consultations";

interface ConsultationsSummaryStatsProps {
  totalCount: number;
  pendingCount: number;
  completeCount: number;
}

export function ConsultationsSummaryStats({
  totalCount,
  pendingCount,
  completeCount,
}: ConsultationsSummaryStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {CONSULTATION_LABELS.kpiTotal}
        </div>
        <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
          {totalCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {CONSULTATION_LABELS.kpiPending}
        </div>
        <div className="text-2xl font-black text-amber-600 mt-1 font-display">
          {pendingCount}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {CONSULTATION_LABELS.kpiComplete}
        </div>
        <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
          {completeCount}
        </div>
      </div>
    </div>
  );
}
