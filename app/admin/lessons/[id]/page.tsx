"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  GraduationCap,
  Layers,
  MapPin,
} from "lucide-react";
import { useSchedulesQuery } from "@/hooks/api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function AdminLessonDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: schedules, isLoading } = useSchedulesQuery();
  const lesson = useMemo(
    () => (schedules ?? []).find((s) => s._id === id) || null,
    [schedules, id],
  );

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-56 w-full rounded-3xl" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Lesson Not Found
        </h2>
        <Link
          href="/admin/lessons"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Lessons</span>
        </Link>
      </div>
    );
  }

  const dayLabel =
    lesson.dayLabel ||
    (typeof lesson.dayIndex === "number" ? DAY_NAMES[lesson.dayIndex] : "") ||
    lesson.dayOfWeek ||
    "—";

  return (
    <div className="space-y-6 pb-12 font-sans">
      <Link
        href="/admin/lessons"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Lessons</span>
      </Link>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 font-mono text-xs font-bold">
                {lesson.courseCode}
              </span>
              <Badge variant="outline" className="text-xs">
                {lesson.teachingType} · Section {lesson.section}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
              {lesson.courseTitle}
            </h1>
          </div>

          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-xs px-3 py-1"
          >
            {lesson.status || "scheduled"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-sky-600" />
              <span>Day</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {dayLabel}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-600" />
              <span>Time Slot</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {lesson.startTime} – {lesson.endTime}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-800/60 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Instructor / Tutor</span>
            </div>
            <div className="text-sm font-bold text-sky-900 dark:text-sky-200">
              {lesson.tutorName || "Assigned Tutor"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-sky-600" />
              <span>Room / Link</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {lesson.buildingRoom || "Online Classroom"}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          <Layers className="w-4 h-4 text-sky-600 shrink-0" />
          <span>
            Teaching format: <strong>{lesson.teachingType}</strong> · Section{" "}
            <strong>{lesson.section}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
