"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  Mail,
  Receipt,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import {
  useEnrollmentDetailQuery,
  useUpdateEnrollmentStatusMutation,
} from "@/hooks/api";
import type { EnrollmentItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

const getAmount = (item: EnrollmentItem) =>
  Number((item as unknown as { amount?: number }).amount ?? item.amountPaid ?? 0);

const getReceipt = (item: EnrollmentItem) =>
  String(
    (item as unknown as { receiptImage?: string }).receiptImage ||
      item.paymentSlipUrl ||
      "",
  );

const getInvoice = (item: EnrollmentItem) =>
  String(
    (item as unknown as { invoiceNumber?: string }).invoiceNumber ||
      `INV-${String(item._id).slice(-6).toUpperCase()}`,
  );

export default function AdminPaymentDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: item, isLoading } = useEnrollmentDetailQuery(id);
  const updateStatusMutation = useUpdateEnrollmentStatusMutation();

  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const handleStatusUpdate = async (status: "approved" | "rejected") => {
    if (!item) return;
    try {
      await updateStatusMutation.mutateAsync({ id: item._id, status });
      setNotice(`Payment ${getInvoice(item)} marked as ${status}.`);
      setTimeout(() => setNotice(null), 3500);
    } catch (err: unknown) {
      setErrorNotice(
        err instanceof Error ? err.message : "Failed to update payment status.",
      );
      setTimeout(() => setErrorNotice(null), 4000);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Payment Record Not Found
        </h2>
        <Link
          href="/admin/payments"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Payments</span>
        </Link>
      </div>
    );
  }

  const invoice = getInvoice(item);
  const amount = getAmount(item);
  const receipt = getReceipt(item);
  const studentKey =
    extractId(item.studentId) || (item.studentEmail || "").toLowerCase().trim();
  const programId = extractId(item.programId);

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {errorNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-rose-200 border border-rose-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/payments"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Payments</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {item.status !== "rejected" && (
            <button
              type="button"
              disabled={updateStatusMutation.isPending}
              onClick={() => handleStatusUpdate("rejected")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject Payment</span>
            </button>
          )}
          {item.status !== "approved" && (
            <button
              type="button"
              disabled={updateStatusMutation.isPending}
              onClick={() => handleStatusUpdate("approved")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {updateStatusMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>Approve Payment</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Invoice & Enrollment Details */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 px-2.5 py-1 rounded-lg">
                {invoice}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#0B1E2B] font-display mt-2">
                {item.programTitle}
              </h1>
              {(item.level || item.section) && (
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 mt-0.5">
                  {[item.level, item.section].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>

            <Badge
              variant="outline"
              className={
                item.status === "approved" || item.status === "completed"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-xs px-3 py-1"
                  : item.status === "rejected"
                    ? "bg-rose-50 text-rose-700 border-rose-200 capitalize text-xs px-3 py-1"
                    : "bg-amber-50 text-amber-800 border-amber-200 capitalize text-xs px-3 py-1"
              }
            >
              {item.status}
            </Badge>
          </div>

          {/* Key Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5" />
                <span>Student</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {item.studentName || "Student"}
              </div>
              {item.studentEmail && (
                <div className="text-slate-500 flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  <span>{item.studentEmail}</span>
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/60 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Amount Paid</span>
              </div>
              <div className="text-lg font-black font-mono text-emerald-800 dark:text-emerald-300">
                {amount.toLocaleString()} MMK
              </div>
              <div className="text-emerald-700/80 dark:text-emerald-300/80 font-semibold">
                {item.paymentMethod}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Payment Date</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {item.paymentDate
                  ? new Date(item.paymentDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "—"}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Advisor
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {item.advisorName || "Assigned Advisor"}
              </div>
              {item.fbMessengerName && (
                <div className="text-sky-700 dark:text-sky-400 font-semibold">
                  FB: {item.fbMessengerName}
                </div>
              )}
            </div>
          </div>

          {/* Quick Cross-Links */}
          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            {studentKey && (
              <Link
                href={`/admin/students/${encodeURIComponent(studentKey)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 text-xs font-bold transition-colors"
              >
                <span>View Student Detail</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
            {programId && (
              <Link
                href={`/admin/programs/${programId}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                <span>View Program Detail</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Right: Payment Receipt */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Receipt className="w-4 h-4 text-sky-600" />
              <span>Payment Receipt</span>
            </div>
            {receipt && (
              <a
                href={receipt}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-sky-600 hover:underline inline-flex items-center gap-1"
              >
                <span>Open Full</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {receipt ? (
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={receipt}
                alt={`Receipt ${invoice}`}
                className="w-full h-auto max-h-[540px] object-contain"
              />
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              No receipt image uploaded.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
