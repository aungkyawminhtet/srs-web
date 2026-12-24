"use client";

import React from "react";
import {
  Clock,
  FileText,
  History,
  Tag,
  User as UserIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ActivityLogItem } from "@/lib/api/types";
import { getActivityResultBadgeClass } from "@/constants/admin/activity";

interface ActivityInformationProps {
  event: ActivityLogItem;
}

export function ActivityInformation({ event }: ActivityInformationProps) {
  return (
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
          className={`text-xs px-3 py-1 ${getActivityResultBadgeClass(
            event.result
          )}`}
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
          {event.actorRole && (
            <div className="text-[11px] text-slate-400 capitalize">
              {event.actorRole.replace("_", " ")}
            </div>
          )}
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
  );
}
