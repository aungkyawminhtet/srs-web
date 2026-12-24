"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  CreditCard,
  ExternalLink,
  Mail,
  User as UserIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EnrollmentItem } from "@/lib/api/types";
import {
  extractEntityId,
  getPaymentAmount,
  getPaymentInvoice,
  getPaymentStatusBadgeClass,
  PAYMENT_LABELS,
} from "@/constants/admin/payments";

interface PaymentInformationProps {
  item: EnrollmentItem;
}

export function PaymentInformation({ item }: PaymentInformationProps) {
  const invoice = getPaymentInvoice(item);
  const amount = getPaymentAmount(item);
  const studentKey =
    extractEntityId(item.studentId) ||
    (item.studentEmail || "").toLowerCase().trim();
  const programId = extractEntityId(item.programId);

  return (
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
          className={`${getPaymentStatusBadgeClass(item.status)} text-xs px-3 py-1`}
        >
          {item.status}
        </Badge>
      </div>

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
            {amount.toLocaleString()} {PAYMENT_LABELS.currencyUnit}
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
  );
}
