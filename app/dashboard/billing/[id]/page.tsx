"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useEnrollmentDetailQuery } from "@/hooks/api";
import { BILLING_INVOICE_META } from "@/constants/dashboard/billing";
import type { ExtendedBillingItem } from "../(components)/BillingInvoicesTable";
import { BillingDetailHeader } from "./(components)/BillingDetailHeader";
import { BillingInvoiceCard } from "./(components)/BillingInvoiceCard";

export default function BillingDetailPage() {
  const params = useParams();
  const billingId = (params?.id as string) || "";

  const { data: item, isLoading } = useEnrollmentDetailQuery(billingId);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">
          {BILLING_INVOICE_META.notFoundTitle}
        </h2>
        <p className="text-xs text-slate-500">
          {BILLING_INVOICE_META.notFoundDescription}
        </p>
        <Link
          href={BILLING_INVOICE_META.backHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{BILLING_INVOICE_META.backLabel}</span>
        </Link>
      </div>
    );
  }

  const extendedItem: ExtendedBillingItem = item;

  return (
    <div className="space-y-6 pb-12 font-sans">
      <BillingDetailHeader item={extendedItem} />

      <BillingInvoiceCard item={extendedItem} />
    </div>
  );
}
