"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Layers,
  MessageSquare,
  GraduationCap,
} from "lucide-react";
import type { ScheduleItem } from "@/lib/api/types";
import {
  LESSON_DETAIL_LABELS,
  SCHEDULE_DAYS,
} from "@/constants/dashboard/schedule";

interface LessonDetailInfoProps {
  lesson: ScheduleItem;
}

export function LessonDetailInfo({ lesson }: LessonDetailInfoProps) {
  const matchedDay = SCHEDULE_DAYS.find((d) => d.index === lesson.dayIndex);
  const dateDisplay =
    matchedDay?.fullDate ||
    lesson.dayDate ||
    lesson.dayLabel ||
    lesson.dayOfWeek ||
    "Weekly Session";

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-6">
      <h2 className="text-base font-bold text-[#0B1E2B] font-display">
        Session Details
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Schedule Day</span>
          </div>
          <div className="font-bold text-slate-900 text-sm">{dateDisplay}</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Time Window</span>
          </div>
          <div className="font-bold text-slate-900 text-sm">
            {lesson.startTime} – {lesson.endTime}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <MapPin className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Room / Classroom</span>
          </div>
          <div className="font-bold text-slate-900 text-sm">
            {lesson.buildingRoom}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <Layers className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Section &amp; Format</span>
          </div>
          <div className="font-bold text-slate-900 text-sm">
            {lesson.section} · {lesson.teachingType}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 sm:col-span-2">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
            <User className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Assigned Tutor</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-900 text-sm">
              {lesson.tutorName || "Assigned Instructor"}
            </span>
            {lesson.tutorName && (
              <Link
                href={`/dashboard/messages?advisor=${encodeURIComponent(
                  lesson.tutorName
                )}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-[#0A5C4C] font-bold hover:bg-emerald-50"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat with Tutor</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={LESSON_DETAIL_LABELS.workspaceHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A5C4C] hover:underline"
        >
          <GraduationCap className="w-4 h-4" />
          <span>{LESSON_DETAIL_LABELS.workspaceLabel} →</span>
        </Link>
      </div>
    </div>
  );
}
