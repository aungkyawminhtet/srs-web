"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  FileText,
  History,
  Tag,
  User as UserIcon,
} from "lucide-react";
import { useActivitiesQuery } from "@/hooks/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminActivityDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: activities, isLoading } = useActivitiesQuery({ limit: 200 });
  const event = useMemo(
    () =>
      (activities ?? []).find((a) => a._id === id || a.eventCode === id) ||
      null,
    [activities, id],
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
      <Link
        href="/admin/activity"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Activity History</span>
      </Link>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 font-mono text-xs font-bold">
                {event.eventCode}
              </span>
              <Badge variant="outline" className="text-xs">
                {event.category}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
              {event.event}
            </h1>
          </div>

          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs px-3 py-1"
          >
            {event.result}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5 text-sky-600" />
              <span>Actor</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {event.actorName || "System"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-sky-600" />
              <span>Category</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {event.category}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-sky-600" />
              <span>Record</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {event.record}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-600" />
              <span>Timestamp</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {new Date(event.createdAt).toLocaleString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-sky-600" />
            <span>Audit Details</span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {event.details || "No additional details recorded."}
          </p>
        </div>
      </div>
    </div>
  );
}
