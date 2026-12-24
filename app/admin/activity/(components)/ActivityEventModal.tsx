"use client";

import React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ActivityLogItem } from "@/lib/api/types";
import { getActivityResultBadgeClass } from "@/constants/admin/activity";

interface ActivityEventModalProps {
  event: ActivityLogItem | null;
  onClose: () => void;
}

export function ActivityEventModal({
  event,
  onClose,
}: ActivityEventModalProps) {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative space-y-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 pr-8">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-slate-400">
              {event.eventCode}
            </span>
            <Badge
              variant="outline"
              className={`px-2 py-0 rounded-full text-[10px] font-bold ${getActivityResultBadgeClass(
                event.result
              )}`}
            >
              {event.result}
            </Badge>
          </div>
          <h3 className="text-lg font-black text-[#0B1E2B] font-display">
            {event.event}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Actor
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {event.actorName}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Category
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {event.category}
            </div>
          </div>
          <div className="col-span-2 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Record
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {event.record}
            </div>
          </div>
          <div className="col-span-2 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Time
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {new Date(event.createdAt).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Details
          </div>
          <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
            {event.details || "No additional details recorded."}
          </p>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#0B1E2B] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
