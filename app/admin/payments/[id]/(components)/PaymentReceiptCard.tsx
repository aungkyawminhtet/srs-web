"use client";

import React from "react";
import { ExternalLink, Receipt } from "lucide-react";
import type { EnrollmentItem } from "@/lib/api/types";
import {
  getPaymentInvoice,
  getPaymentReceipt,
} from "@/constants/admin/payments";

interface PaymentReceiptCardProps {
  item: EnrollmentItem;
}

export function PaymentReceiptCard({ item }: PaymentReceiptCardProps) {
  const receipt = getPaymentReceipt(item);
  const invoice = getPaymentInvoice(item);

  return (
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
  );
}
