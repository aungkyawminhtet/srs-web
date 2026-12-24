"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import type { ConsultationItem } from "@/lib/api/types";

interface ConsultationDetailHeaderProps {
  status: ConsultationItem["status"];
  isPending: boolean;
  onToggleStatus: () => void;
}

export function ConsultationDetailHeader({
  status,
  isPending,
  onToggleStatus,
}: ConsultationDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/consultations"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Consultations</span>
      </Link>

      <button
        type="button"
        disabled={isPending}
        onClick={onToggleStatus}
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 ${
          status === "complete"
            ? "bg-amber-500 hover:bg-amber-600 text-white"
            : "bg-emerald-600 hover:bg-emerald-700 text-white"
        }`}
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <CheckCircle2 className="w-4 h-4" />
        )}
        <span>
          {status === "complete" ? "Reopen as Pending" : "Mark as Complete"}
        </span>
      </button>
    </div>
  );
}
