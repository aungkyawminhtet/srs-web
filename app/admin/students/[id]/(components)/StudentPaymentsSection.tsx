"use client";

import React from "react";
import { CheckCircle2, Loader2, Receipt, XCircle } from "lucide-react";
import type { EnrollmentItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";

export interface ReceiptPreviewState {
  url: string;
  invoice: string;
  program: string;
}

interface StudentPaymentsSectionProps {
  enrollments: EnrollmentItem[];
  canManagePayments: boolean;
  updatingPaymentId: string | null;
  getEnrollmentAmount: (enr: EnrollmentItem) => number;
  getReceiptUrl: (enr: EnrollmentItem) => string;
  getInvoiceNumber: (enr: EnrollmentItem) => string;
  onPreviewReceipt: (preview: ReceiptPreviewState) => void;
  onPaymentDecision: (
    enr: EnrollmentItem,
    status: "approved" | "rejected",
  ) => void;
}

export function StudentPaymentsSection({
  enrollments,
  canManagePayments,
  updatingPaymentId,
  getEnrollmentAmount,
  getReceiptUrl,
  getInvoiceNumber,
  onPreviewReceipt,
  onPaymentDecision,
}: StudentPaymentsSectionProps) {
  return (
    <div className="space-y-3">
      {enrollments.map((enr) => {
        const amount = getEnrollmentAmount(enr);
        const receiptUrl = getReceiptUrl(enr);
        const invoice = getInvoiceNumber(enr);
        const isUpdating = updatingPaymentId === enr._id;
        return (
          <div
            key={enr._id}
            className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-md">
                  {invoice}
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {enr.programTitle}
                </span>
                <Badge
                  variant="outline"
                  className={
                    enr.status === "approved" || enr.status === "completed"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-[10px]"
                      : enr.status === "rejected"
                        ? "bg-rose-50 text-rose-700 border-rose-200 capitalize text-[10px]"
                        : "bg-amber-50 text-amber-800 border-amber-200 capitalize text-[10px]"
                  }
                >
                  {enr.status}
                </Badge>
              </div>
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                <span>
                  Amount:{" "}
                  <strong className="text-slate-900 font-mono">
                    {amount.toLocaleString()} MMK
                  </strong>
                </span>
                <span>Method: {enr.paymentMethod}</span>
                {enr.paymentDate && (
                  <span>
                    Date: {new Date(enr.paymentDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {receiptUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onPreviewReceipt({
                      url: receiptUrl,
                      invoice,
                      program: enr.programTitle,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>View Receipt</span>
                </button>
              )}

              {canManagePayments && enr.status === "pending" && (
                <>
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => onPaymentDecision(enr, "approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => onPaymentDecision(enr, "rejected")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
