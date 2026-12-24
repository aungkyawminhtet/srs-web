"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import {
  useConsultationsQuery,
  useUpdateConsultationMutation,
} from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ConsultationDetailHeader } from "./(components)/Header";
import { ConsultationInformation } from "./(components)/ConsultationInformation";

export default function AdminConsultationDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: consultations, isLoading } = useConsultationsQuery();
  const updateMutation = useUpdateConsultationMutation();
  const [notice, setNotice] = useState<string | null>(null);

  const item = useMemo(
    () => (consultations ?? []).find((c) => c._id === id) || null,
    [consultations, id]
  );

  const handleToggleStatus = async () => {
    if (!item) return;
    const nextStatus = item.status === "complete" ? "pending" : "complete";
    await updateMutation.mutateAsync({
      id: item._id,
      payload: { status: nextStatus, isRead: true },
    });
    setNotice(
      nextStatus === "complete"
        ? "Consultation marked complete."
        : "Consultation reopened as pending."
    );
    setTimeout(() => setNotice(null), 3500);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Consultation Not Found
        </h2>
        <Link
          href="/admin/consultations"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Consultations</span>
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

      <ConsultationDetailHeader
        status={item.status}
        isPending={updateMutation.isPending}
        onToggleStatus={handleToggleStatus}
      />

      <ConsultationInformation item={item} />
    </div>
  );
}
