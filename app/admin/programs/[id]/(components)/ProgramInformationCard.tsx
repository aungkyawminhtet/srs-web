"use client";

import React from "react";
import { BookOpen, Calendar, DollarSign, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProgramItem } from "@/lib/api/types";
import { PROGRAM_DEFAULTS } from "@/constants/admin/programs";

interface ProgramInformationCardProps {
  program: ProgramItem;
  connectedSubjectName: string;
  activeStudentsCount: number;
  connectedMentorsCount: number;
  progressPct: number;
  completedModules: number;
  totalModules: number;
  inProgressModules: number;
  certificatesCount: number;
}

export function ProgramInformationCard({
  program,
  connectedSubjectName,
  activeStudentsCount,
  connectedMentorsCount,
  progressPct,
  completedModules,
  totalModules,
  inProgressModules,
  certificatesCount,
}: ProgramInformationCardProps) {
  const priceDisplay =
    program.priceText ||
    (program.tuitionFee
      ? `$${program.tuitionFee}/month`
      : program.price
        ? `$${program.price}/month`
        : "—");

  const statusLabel =
    program.status === "draft"
      ? "Draft"
      : program.status === "archived" || program.isActive === false
        ? "Archived"
        : "Published";

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-64 h-40 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
          {program.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={program.thumbnail}
              alt={program.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-sky-50 text-sky-600">
              <BookOpen className="w-10 h-10" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-bold"
            >
              {connectedSubjectName}
            </Badge>
            <Badge
              variant="outline"
              className="bg-slate-100 text-slate-700 border-slate-200 text-[11px] font-semibold"
            >
              {program.gradeLevel || program.level || PROGRAM_DEFAULTS.grades}
            </Badge>
            <Badge
              variant="outline"
              className={
                statusLabel === "Published"
                  ? "bg-sky-50 text-sky-700 border-sky-200 text-[11px] font-bold"
                  : "bg-amber-50 text-amber-800 border-amber-200 text-[11px] font-bold"
              }
            >
              {statusLabel}
            </Badge>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display tracking-tight">
              {program.title}
            </h1>
            {program.headline && program.headline !== program.description && (
              <p className="text-sm font-semibold text-sky-700 mt-0.5">
                {program.headline}
              </p>
            )}
            {(program.overview || program.description) && (
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-3xl">
                {program.overview || program.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>{priceDisplay}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-sky-600" />
              <span>
                {program.format || PROGRAM_DEFAULTS.format} ·{" "}
                {program.duration || PROGRAM_DEFAULTS.duration} ·{" "}
                {program.lessonsCount || PROGRAM_DEFAULTS.lessonsCount} lessons
              </span>
            </span>
            {program.scheduleOptions && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{program.scheduleOptions}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-800/60">
          <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Enrolled Students
          </div>
          <div className="text-2xl font-black text-sky-800 dark:text-sky-200 font-display mt-0.5">
            {activeStudentsCount}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Connected Mentors
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-display mt-0.5">
            {connectedMentorsCount}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/60">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Syllabus Progress
            </span>
            <span className="text-xs font-black font-mono text-emerald-800 dark:text-emerald-300">
              {progressPct}%
            </span>
          </div>
          <div className="w-full h-2 bg-emerald-100 dark:bg-emerald-950 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 font-medium mt-1">
            {completedModules}/{totalModules} completed
            {inProgressModules > 0 ? ` · ${inProgressModules} active` : ""}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-800/60">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Certificates Issued
          </div>
          <div className="text-2xl font-black text-amber-700 dark:text-amber-300 font-display mt-0.5">
            {certificatesCount}
          </div>
        </div>
      </div>
    </div>
  );
}
