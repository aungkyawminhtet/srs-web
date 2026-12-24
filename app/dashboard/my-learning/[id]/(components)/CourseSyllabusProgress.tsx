"use client";

import React from "react";
import { Award, CheckCircle2, Clock, Circle, BookOpen } from "lucide-react";
import type { ProgramItem } from "@/lib/api/types";
import {
  COURSE_WORKSPACE_LABELS,
  SYLLABUS_MODULE_STATUS_LABELS,
} from "@/constants/dashboard/my-learning";

interface CourseSyllabusProgressProps {
  program?: ProgramItem;
  progressPercent: number;
  completedModules: number;
  totalModules: number;
  hasCertificate: boolean;
  onOpenCertificate: () => void;
}

export function CourseSyllabusProgress({
  program,
  progressPercent,
  completedModules,
  totalModules,
  hasCertificate,
  onOpenCertificate,
}: CourseSyllabusProgressProps) {
  const syllabus = program?.syllabus ?? [];

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0B1E2B] font-display">
            {COURSE_WORKSPACE_LABELS.syllabusHeading}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {totalModules > 0
              ? `${completedModules} of ${totalModules} modules completed`
              : `${progressPercent}% overall progress`}
          </p>
        </div>
        <span className="text-lg font-black font-mono text-[#0A5C4C]">
          {progressPercent}%
        </span>
      </div>

      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            progressPercent === 100 ? "bg-emerald-500" : "bg-sky-500"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {hasCertificate && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-emerald-50/70 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-900">
                100% Course Completion Unlocked!
              </div>
              <div className="text-[11px] text-slate-600">
                Download or print your official Certificate of Completion.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCertificate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
          >
            <Award className="w-3.5 h-3.5" />
            <span>View Certificate</span>
          </button>
        </div>
      )}

      {syllabus.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400 space-y-2">
          <BookOpen className="w-7 h-7 mx-auto text-slate-300" />
          <p>{COURSE_WORKSPACE_LABELS.noSyllabusText}</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {syllabus.map((mod, idx) => {
            const st = mod.status || "pending";
            const statusMeta = SYLLABUS_MODULE_STATUS_LABELS[st];
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-bold text-slate-900">
                    Module {mod.moduleNumber || idx + 1}: {mod.title}
                    {mod.hours ? (
                      <span className="ml-2 text-[11px] font-mono text-slate-400">
                        ({mod.hours}h)
                      </span>
                    ) : null}
                  </div>
                  {(mod.description || mod.desc) && (
                    <p className="text-slate-600 leading-relaxed">
                      {mod.description || mod.desc}
                    </p>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 border w-fit ${statusMeta.badgeClass}`}
                >
                  {st === "completed" && <CheckCircle2 className="w-3 h-3" />}
                  {st === "in_progress" && <Clock className="w-3 h-3" />}
                  {st === "pending" && <Circle className="w-2.5 h-2.5" />}
                  <span>{statusMeta.label}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
