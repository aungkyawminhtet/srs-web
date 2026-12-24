"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  BILLING_INVOICE_META,
  BILLING_STATUS_BADGE_CLASSES,
} from "@/constants/dashboard/billing";
import {
  formatInvoiceNumber,
  type ExtendedBillingItem,
} from "../../(components)/BillingInvoicesTable";

interface BillingInvoiceCardProps {
  item: ExtendedBillingItem;
}

export function BillingInvoiceCard({ item }: BillingInvoiceCardProps) {
  const invoiceNo = formatInvoiceNumber(item);
  const amount = Number(item.amount ?? item.amountPaid ?? 0);
  const paymentDate = new Date(
    item.paymentDate || item.createdAt || Date.now()
  ).toLocaleDateString();
  const badgeClass =
    BILLING_STATUS_BADGE_CLASSES[item.status] ||
    BILLING_STATUS_BADGE_CLASSES.pending;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-9 border border-slate-200/80 shadow-2xs space-y-8">
      {/* Top Header: Issuer & Invoice Metadata */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1">
          <div className="text-lg font-black text-[#0B1E2B] font-display">
            {BILLING_INVOICE_META.issuerName}
          </div>
          <p className="text-xs text-slate-500">
            {BILLING_INVOICE_META.issuerAddress}
          </p>
          <p className="text-xs text-slate-500">
            {BILLING_INVOICE_META.issuerEmail} ·{" "}
            {BILLING_INVOICE_META.issuerPhone}
          </p>
        </div>

        <div className="sm:text-right space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Official Tuition Receipt
          </div>
          <div className="text-lg font-mono font-black text-[#0A5C4C]">
            {invoiceNo}
          </div>
          <div className="text-xs text-slate-500">Date: {paymentDate}</div>
          <div className="pt-1">
            <Badge variant="outline" className={badgeClass}>
              {item.status}
            </Badge>
          </div>
        </div>
      </div>

      {/* Billed To & Payment Method */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Billed To
          </div>
          <div className="text-sm font-bold text-slate-900">
            {item.studentName || "Enrolled Student"}
          </div>
          {item.studentEmail && (
            <div className="text-slate-600">{item.studentEmail}</div>
          )}
          {item.fbMessengerName && (
            <div className="text-slate-500">
              Messenger: {item.fbMessengerName}
            </div>
          )}
          {item.notes && <div className="text-slate-500">{item.notes}</div>}
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Payment Summary
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Method</span>
            <span className="font-bold text-slate-900">
              {item.paymentMethod}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Payment Date</span>
            <span className="font-semibold text-slate-800">{paymentDate}</span>
          </div>
          {item.transactionId && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Transaction ID</span>
              <span className="font-mono font-semibold text-slate-800">
                {item.transactionId}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Line Item Breakdown */}
      <div className="rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="grid grid-cols-12 bg-slate-50/80 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <div className="col-span-7">Program / Enrollment</div>
          <div className="col-span-2 text-center">Class</div>
          <div className="col-span-3 text-right">Amount</div>
        </div>
        <div className="grid grid-cols-12 px-5 py-4 text-xs items-center border-t border-slate-100">
          <div className="col-span-7 space-y-0.5">
            <div className="font-bold text-slate-900">{item.programTitle}</div>
            {item.advisorName && (
              <div className="text-[11px] text-slate-500">
                Advisor: {item.advisorName}
              </div>
            )}
          </div>
          <div className="col-span-2 text-center text-slate-600">
            {[item.level, item.section].filter(Boolean).join(" · ") || "Standard"}
          </div>
          <div className="col-span-3 text-right font-bold text-slate-900">
            {amount.toLocaleString()} {BILLING_INVOICE_META.defaultCurrency}
          </div>
        </div>
        <div className="flex items-center justify-between px-5 py-4 bg-[#EAF5F2]/50 border-t border-slate-200/70">
          <span className="text-xs font-bold text-slate-700">Total Paid</span>
          <span className="text-base sm:text-lg font-black text-[#0A5C4C] font-display">
            {amount.toLocaleString()} {BILLING_INVOICE_META.defaultCurrency}
          </span>
        </div>
      </div>

      {/* Attached Payment Slip */}
      {item.paymentSlipUrl && (
        <div className="space-y-3 pt-2 print:hidden">
          <div className="text-xs font-bold text-slate-700">
            Submitted Payment Receipt
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.paymentSlipUrl}
              alt={`Receipt for ${invoiceNo}`}
              className="max-h-72 rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
