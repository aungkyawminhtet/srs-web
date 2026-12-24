"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, XCircle } from "lucide-react";
import type { EnrollmentItem } from "@/lib/api/types";

interface PaymentDetailHeaderProps {
  status: EnrollmentItem["status"];
  isPending: boolean;
  onStatusUpdate: (status: "approved" | "rejected") => void;
}

export function PaymentDetailHeader({
  status,
  isPending,
  onStatusUpdate,
}: PaymentDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/payments"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Payments</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        {status !== "rejected" && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => onStatusUpdate("rejected")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            <span>Reject Payment</span>
          </button>
        )}
        {status !== "approved" && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => onStatusUpdate("approved")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>Approve Payment</span>
          </button>
        )}
      </div>
    </div>
  );
}
