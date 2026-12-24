"use client";

import React from "react";
import { Award } from "lucide-react";
import { COURSE_SYLLABUS_EDITOR_COPY } from "@/constants/instructor/courses";

interface CourseCompletionProgressCardProps {
  totalModules: number;
  completedCount: number;
  inProgressCount: number;
  progressPercent: number;
}

export function CourseCompletionProgressCard({
  totalModules,
  completedCount,
  inProgressCount,
  progressPercent,
}: CourseCompletionProgressCardProps) {
  if (totalModules <= 0) return null;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-slate-900">
            {COURSE_SYLLABUS_EDITOR_COPY.progressTitle}
          </p>
          <p className="text-[11px] text-slate-500">
            {completedCount} of {totalModules} modules completed
            {inProgressCount > 0 ? ` · ${inProgressCount} in progress` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {progressPercent === 100 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>{COURSE_SYLLABUS_EDITOR_COPY.certificatesIssuedBadge}</span>
            </span>
          )}
          <span className="text-sm font-black font-mono text-sky-700">
            {progressPercent}%
          </span>
        </div>
      </div>

      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            progressPercent === 100 ? "bg-emerald-500" : "bg-sky-500"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
