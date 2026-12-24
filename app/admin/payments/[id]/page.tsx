"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import {
  useEnrollmentDetailQuery,
  useUpdateEnrollmentStatusMutation,
} from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { getPaymentInvoice } from "@/constants/admin/payments";
import { PaymentDetailHeader } from "./(components)/Header";
import { PaymentInformation } from "./(components)/PaymentInformation";
import { PaymentReceiptCard } from "./(components)/PaymentReceiptCard";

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
      setNotice(`Payment ${getPaymentInvoice(item)} marked as ${status}.`);
      setTimeout(() => setNotice(null), 3500);
    } catch (err: unknown) {
      setErrorNotice(
        err instanceof Error ? err.message : "Failed to update payment status."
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

      <PaymentDetailHeader
        status={item.status}
        isPending={updateStatusMutation.isPending}
        onStatusUpdate={handleStatusUpdate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <PaymentInformation item={item} />
        <PaymentReceiptCard item={item} />
      </div>
    </div>
  );
}
