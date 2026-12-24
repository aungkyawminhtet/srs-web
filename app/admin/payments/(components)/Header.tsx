"use client";

import React from "react";
import { Download } from "lucide-react";
import { PAYMENT_LABELS } from "@/constants/admin/payments";

interface PaymentsHeaderProps {
  onExportCsv: () => void;
}

export function PaymentsHeader({ onExportCsv }: PaymentsHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {PAYMENT_LABELS.pageTitle}
      </h1>

      <button
        type="button"
        onClick={onExportCsv}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
        <span>{PAYMENT_LABELS.exportCsv}</span>
      </button>
    </div>
  );
}
