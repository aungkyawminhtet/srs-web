"use client";

import React from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  Mail,
  MessageSquare,
  Phone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ConsultationItem } from "@/lib/api/types";

interface ConsultationInformationProps {
  item: ConsultationItem;
}

export function ConsultationInformation({
  item,
}: ConsultationInformationProps) {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-600 font-mono">
            Consultation Request · {item.requestCode}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display mt-1">
            {item.fullName}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Submitted{" "}
            {new Date(item.createdAt).toLocaleString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            item.status === "complete"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-xs px-3 py-1"
              : "bg-amber-50 text-amber-800 border-amber-200 capitalize text-xs px-3 py-1"
          }
        >
          {item.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-sky-600" />
            <span>Phone</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            {item.phone || "—"}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-sky-600" />
            <span>Email</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white break-all">
            {item.email || "—"}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-800/60 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Program of Interest</span>
          </div>
          <div className="text-sm font-bold text-sky-900 dark:text-sky-200">
            {item.programTitle || "General"}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-sky-600" />
            <span>Grade / Level</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            {item.grade || "—"}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1 sm:col-span-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-sky-600" />
            <span>Preferred Date &amp; Time</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>
              {item.preferredDate} · {item.preferredTime}
              {item.timezone ? ` (${item.timezone})` : ""}
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
          <span>Notes &amp; Learning Goals</span>
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
          {item.notes || "No additional notes provided."}
        </p>
      </div>
    </div>
  );
}
