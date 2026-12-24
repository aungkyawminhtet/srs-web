"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  User as UserIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { ScheduleItem } from "@/lib/api/types";
import {
  extractScheduleRefId,
  SCHEDULE_DAYS,
  SCHEDULE_STATUS_OPTIONS,
  SCHEDULE_TEACHING_TYPES,
  type ScheduleFormState,
} from "@/constants/admin/scheduling";

interface ScheduleInformationProps {
  item: ScheduleItem;
  isEditing: boolean;
  formState: ScheduleFormState;
  onFormChange: (next: ScheduleFormState) => void;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function ScheduleInformation({
  item,
  isEditing,
  formState,
  onFormChange,
  isSaving,
  onSubmit,
}: ScheduleInformationProps) {
  const dayObj = SCHEDULE_DAYS.find((d) => d.index === item.dayIndex);
  const programId = extractScheduleRefId(item.programId);
  const tutorId = extractScheduleRefId(item.tutorId);

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <span className="font-mono text-xs font-bold text-[#0A5C4C] bg-[#EAF5F2] px-2.5 py-1 rounded-lg">
            {item.courseCode}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display mt-2">
            {item.courseTitle}
          </h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            {item.teachingType} · Section {item.section}
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            item.status === "cancelled"
              ? "bg-rose-50 text-rose-700 border-rose-200 capitalize text-xs px-3 py-1"
              : item.status === "completed"
                ? "bg-sky-50 text-sky-700 border-sky-200 capitalize text-xs px-3 py-1"
                : "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-xs px-3 py-1"
          }
        >
          {item.status || "scheduled"}
        </Badge>
      </div>

      {isEditing ? (
        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Course Title *
              </label>
              <input
                type="text"
                required
                value={formState.courseTitle}
                onChange={(e) =>
                  onFormChange({ ...formState, courseTitle: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Course Code
              </label>
              <input
                type="text"
                value={formState.courseCode}
                onChange={(e) =>
                  onFormChange({ ...formState, courseCode: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Instructor Name
              </label>
              <input
                type="text"
                value={formState.tutorName}
                onChange={(e) =>
                  onFormChange({ ...formState, tutorName: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Day of Week
              </label>
              <FormSelect
                value={String(formState.dayIndex)}
                onChange={(val) =>
                  onFormChange({ ...formState, dayIndex: Number(val) })
                }
                options={SCHEDULE_DAYS.map((d) => ({
                  value: String(d.index),
                  label: d.full,
                }))}
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Start Time
              </label>
              <input
                type="time"
                required
                value={formState.startTime}
                onChange={(e) =>
                  onFormChange({ ...formState, startTime: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                End Time
              </label>
              <input
                type="time"
                required
                value={formState.endTime}
                onChange={(e) =>
                  onFormChange({ ...formState, endTime: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Teaching Type
              </label>
              <FormSelect
                value={formState.teachingType}
                onChange={(val) =>
                  onFormChange({
                    ...formState,
                    teachingType: val as "LECT" | "LAB" | "TUTORIAL",
                  })
                }
                options={SCHEDULE_TEACHING_TYPES}
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Status
              </label>
              <FormSelect
                value={formState.status}
                onChange={(val) =>
                  onFormChange({
                    ...formState,
                    status: val as "scheduled" | "completed" | "cancelled",
                  })
                }
                options={SCHEDULE_STATUS_OPTIONS}
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Section
              </label>
              <input
                type="text"
                value={formState.section}
                onChange={(e) =>
                  onFormChange({ ...formState, section: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Room / Online Classroom
              </label>
              <input
                type="text"
                value={formState.buildingRoom}
                onChange={(e) =>
                  onFormChange({ ...formState, buildingRoom: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Day of Week</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {dayObj?.full || item.dayLabel || "Monday"}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Class Time</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {item.startTime} – {item.endTime}
              </div>
              {item.durationHours && (
                <div className="text-slate-500">
                  {item.durationHours}h duration
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Instructor</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {item.tutorName || "Academic Mentor"}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Classroom</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {item.buildingRoom || "Online Classroom"}
              </div>
            </div>
          </div>

          {(programId || tutorId) && (
            <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
              {programId && (
                <Link
                  href={`/admin/programs/${programId}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#0A5C4C] text-xs font-bold transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>View Connected Program</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
              {tutorId && (
                <Link
                  href={`/admin/tutors/${tutorId}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  <span>View Instructor Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
