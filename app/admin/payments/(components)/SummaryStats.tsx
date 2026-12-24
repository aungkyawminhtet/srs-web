"use client";

import React from "react";
import { PAYMENT_LABELS } from "@/constants/admin/payments";

interface PaymentsSummaryStatsProps {
  totalInvoices: number;
  approvedRevenue: number;
  approvedCount: number;
  pendingCount: number;
}

export function PaymentsSummaryStats({
  totalInvoices,
  approvedRevenue,
  approvedCount,
  pendingCount,
}: PaymentsSummaryStatsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          {PAYMENT_LABELS.kpiTotalInvoices}
        </span>
        <div className="text-2xl font-black text-[#0B1E2B] font-display">
          {totalInvoices}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          {PAYMENT_LABELS.kpiVerifiedRevenue}
        </span>
        <div className="text-2xl font-black text-[#0A5C4C] font-display">
          {approvedRevenue.toLocaleString()}{" "}
          <span className="text-xs font-bold">{PAYMENT_LABELS.currencyUnit}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          {PAYMENT_LABELS.kpiApproved}
        </span>
        <div className="text-2xl font-black text-emerald-700 font-display">
          {approvedCount}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          {PAYMENT_LABELS.kpiPendingReview}
        </span>
        <div className="text-2xl font-black text-amber-600 font-display">
          {pendingCount}
        </div>
      </div>
    </div>
  );
}
