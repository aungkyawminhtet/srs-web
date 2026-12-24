"use client";

import React from "react";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SubjectItem } from "@/lib/api/types";
import { SUBJECT_ICON_MAP } from "@/constants/admin/subjects";

interface InformationProps {
  subject: SubjectItem;
  connectedProgramsCount: number;
  connectedTutorsCount: number;
}

export function Information({
  subject,
  connectedProgramsCount,
  connectedTutorsCount,
}: InformationProps) {
  const IconComp =
    SUBJECT_ICON_MAP[subject.icon || subject.iconName || ""] || BookOpen;
  const subjectName = subject.name || subject.title || "Academic Subject";
  const themeColor = subject.color || "#0A5C4C";
  const isActive = subject.status !== "archived";

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start gap-5">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
          style={{
            backgroundColor: `${themeColor}18`,
            color: themeColor,
          }}
        >
          <IconComp className="w-8 h-8" />
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="font-mono text-xs font-bold bg-slate-50 text-slate-800 border-slate-200"
            >
              {subject.code || "N/A"}
            </Badge>
            <Badge
              variant="outline"
              className="bg-teal-50 text-teal-800 border-teal-200 text-[11px] font-semibold"
            >
              {subject.category || "General"}
            </Badge>
            <Badge
              variant="outline"
              className="bg-slate-100 text-slate-700 border-slate-200 text-[11px] font-semibold"
            >
              {subject.gradeLevel || "Grades K-12"}
            </Badge>
            <Badge
              variant="outline"
              className={
                isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px] font-bold"
                  : "bg-slate-100 text-slate-500 border-slate-200 text-[11px] font-bold"
              }
            >
              {isActive ? "Active" : "Archived"}
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display tracking-tight">
            {subjectName}
          </h1>

          {subject.description && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              {subject.description}
            </p>
          )}
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Connected Programs
          </div>
          <div className="text-2xl font-black text-emerald-800 font-display mt-0.5">
            {connectedProgramsCount}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
            Connected Tutors
          </div>
          <div className="text-2xl font-black text-sky-800 font-display mt-0.5">
            {connectedTutorsCount}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Discipline Code
          </div>
          <div className="text-xl font-black font-mono text-slate-900 mt-0.5">
            {subject.code || "—"}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Theme Color
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="w-5 h-5 rounded-md border border-slate-200 shrink-0"
              style={{ backgroundColor: themeColor }}
            />
            <span className="text-xs font-mono font-bold text-slate-800">
              {themeColor}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
