"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  BILLING_INVOICE_META,
  BILLING_STATUS_BADGE_CLASSES,
} from "@/constants/dashboard/billing";
import {
  formatInvoiceNumber,
  type ExtendedBillingItem,
} from "../../(components)/BillingInvoicesTable";

interface BillingDetailHeaderProps {
  item: ExtendedBillingItem;
}

export function BillingDetailHeader({ item }: BillingDetailHeaderProps) {
  const invoiceNo = formatInvoiceNumber(item);
  const dateStr = new Date(
    item.paymentDate || item.createdAt || Date.now()
  ).toLocaleDateString();
  const badgeClass =
    BILLING_STATUS_BADGE_CLASSES[item.status] ||
    BILLING_STATUS_BADGE_CLASSES.pending;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={BILLING_INVOICE_META.backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0A5C4C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{BILLING_INVOICE_META.backLabel}</span>
        </Link>

        <Badge variant="outline" className={badgeClass}>
          {item.status}
        </Badge>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            Invoice {invoiceNo}
          </h1>
          <p className="text-xs text-slate-500">
            Program:{" "}
            <strong className="text-slate-800">{item.programTitle}</strong>
            {" · "}Issued on{" "}
            <strong className="text-slate-800">{dateStr}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>{BILLING_INVOICE_META.printLabel}</span>
        </button>
      </div>
    </div>
  );
}
