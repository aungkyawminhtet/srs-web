"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useActivitiesQuery } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityDetailHeader } from "./(components)/Header";
import { ActivityInformation } from "./(components)/ActivityInformation";

export default function AdminActivityDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: activities, isLoading } = useActivitiesQuery({ limit: 200 });
  const event = useMemo(
    () =>
      (activities ?? []).find((a) => a._id === id || a.eventCode === id) ||
      null,
    [activities, id]
  );

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-60 w-full rounded-3xl" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Activity Event Not Found
        </h2>
        <Link
          href="/admin/activity"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Activity History</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <ActivityDetailHeader />
      <ActivityInformation event={event} />
    </div>
  );
}
