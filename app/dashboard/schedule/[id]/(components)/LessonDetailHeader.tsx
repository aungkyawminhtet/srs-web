"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ScheduleItem } from "@/lib/api/types";
import {
  LESSON_DETAIL_LABELS,
  TEACHING_TYPE_BADGES,
} from "@/constants/dashboard/schedule";

interface LessonDetailHeaderProps {
  lesson: ScheduleItem;
}

export function LessonDetailHeader({ lesson }: LessonDetailHeaderProps) {
  const typeMeta = TEACHING_TYPE_BADGES[lesson.teachingType] ?? {
    label: lesson.teachingType,
    className: "bg-slate-50 text-slate-700 border-slate-200",
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={LESSON_DETAIL_LABELS.backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0A5C4C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{LESSON_DETAIL_LABELS.backLabel}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className={typeMeta.className}>
            {typeMeta.label}
          </Badge>
          {lesson.status && (
            <Badge
              variant="outline"
              className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
            >
              {lesson.status}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-[#8B2323]">
            {lesson.courseCode}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            {lesson.courseTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => alert(`Connecting to room ${lesson.buildingRoom}...`)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer shrink-0"
        >
          <Video className="w-4 h-4" />
          <span>{LESSON_DETAIL_LABELS.joinRoomLabel}</span>
        </button>
      </div>
    </div>
  );
}
