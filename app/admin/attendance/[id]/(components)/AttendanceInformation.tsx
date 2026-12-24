"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Clock,
  FileText,
  Mail,
  MapPin,
  TrendingUp,
  User as UserIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { EnrollmentItem, ScheduleItem } from "@/lib/api/types";
import {
  getAttendanceReportBadgeClass,
  mapEnrollmentToAttendanceRow,
} from "@/constants/admin/attendance";

interface AttendanceInformationProps {
  enrollment: EnrollmentItem;
  schedules: ScheduleItem[];
  isSchedulesLoading: boolean;
}

export function AttendanceInformation({
  enrollment,
  schedules,
  isSchedulesLoading,
}: AttendanceInformationProps) {
  const row = mapEnrollmentToAttendanceRow(enrollment);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Attendance & Progress Card */}
      <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-5 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#EAF5F2] text-[#0A5C4C] font-mono text-xs font-bold">
                ENR-{enrollment._id.slice(-6).toUpperCase()}
              </span>
              <Badge
                variant="outline"
                className="capitalize text-xs border-slate-200 text-slate-700"
              >
                {enrollment.status}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display pt-1">
              {row.name}
            </h1>
            {row.email && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{row.email}</span>
              </p>
            )}
          </div>

          <Badge
            variant="secondary"
            className={`border-none font-semibold text-xs px-3 py-1 ${getAttendanceReportBadgeClass(
              row.report
            )}`}
          >
            Report: {row.report}
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="p-4 rounded-2xl bg-[#F4F8F6] border border-[#DCEAE4] space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#0B1E2B]">
              Session Attendance &amp; Completion
            </span>
            <span className="font-black font-mono text-[#0A5C4C]">
              {row.attendance}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white border border-slate-200/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0A5C4C] transition-all"
              style={{ width: `${row.progressPercent}%` }}
            />
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Enrolled Program</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{row.program}</div>
            {(enrollment.level || enrollment.section) && (
              <div className="text-slate-500 font-medium">
                {[enrollment.level, enrollment.section]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Assigned Tutor / Advisor</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{row.tutor}</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Practice Trend</span>
            </div>
            <div className="text-sm font-bold text-[#0A5C4C]">
              {row.practice}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Enrolled Since</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {enrollment.createdAt
                ? new Date(enrollment.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "—"}
            </div>
          </div>
        </div>

        {/* Advisor Progress Note */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Progress &amp; Attendance Notes</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {row.note}
          </p>
        </div>
      </div>

      {/* Scheduled Live Sessions Panel */}
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-black text-[#0B1E2B] font-display">
              Class Sessions
            </h2>
            <p className="text-xs text-slate-500">
              Weekly schedule blocks linked to this learner&apos;s program
            </p>
          </div>
          <Badge variant="outline" className="font-mono text-xs">
            {schedules.length}
          </Badge>
        </div>

        {isSchedulesLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
          </div>
        ) : schedules.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-400">
            No scheduled sessions linked to this program yet.
          </div>
        ) : (
          <div className="space-y-3">
            {schedules.map((sched) => (
              <Link
                key={sched._id}
                href={`/admin/scheduling/${sched._id}`}
                className="block p-4 rounded-2xl bg-slate-50 hover:bg-[#EAF5F2]/60 border border-slate-200/70 transition-colors space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#0A5C4C]">
                    {sched.courseCode} · {sched.teachingType}
                  </span>
                  <Badge
                    variant="outline"
                    className="text-[10px] capitalize bg-white"
                  >
                    {sched.status || "scheduled"}
                  </Badge>
                </div>
                <div className="font-bold text-[#0B1E2B] text-sm">
                  {sched.courseTitle}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                    <Clock className="w-3 h-3 text-[#0A5C4C]" />
                    {sched.dayLabel || sched.dayOfWeek || "Weekly"}{" "}
                    {sched.startTime}–{sched.endTime}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {sched.buildingRoom}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
