"use client";

import React from "react";
import { Award, CheckCircle2, Circle, Clock } from "lucide-react";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { STUDENT_DEFAULTS } from "@/constants/admin/students";

export interface EnrollmentProgressInfo {
  pct: number;
  completed: number;
  total: number;
  prog?: ProgramItem;
}

interface StudentCoursesSectionProps {
  enrollments: EnrollmentItem[];
  computeProgress: (enr: EnrollmentItem) => EnrollmentProgressInfo;
  hasCertificate: (enr: EnrollmentItem) => boolean;
}

export function StudentCoursesSection({
  enrollments,
  computeProgress,
  hasCertificate,
}: StudentCoursesSectionProps) {
  if (enrollments.length === 0) {
    return (
      <div className="py-12 text-center text-slate-400 text-xs">
        No enrolled courses yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {enrollments.map((enr) => {
        const { pct, completed, total, prog } = computeProgress(enr);
        const certified = hasCertificate(enr);
        return (
          <div
            key={enr._id}
            className="rounded-2xl border border-slate-200/80 p-5 bg-slate-50/40 space-y-3.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-black text-slate-900">
                    {enr.programTitle}
                  </h3>
                  <Badge
                    variant="outline"
                    className={
                      enr.status === "approved" || enr.status === "completed"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-[10px]"
                        : enr.status === "rejected"
                          ? "bg-rose-50 text-rose-700 border-rose-200 capitalize text-[10px]"
                          : "bg-amber-50 text-amber-800 border-amber-200 capitalize text-[10px]"
                    }
                  >
                    {enr.status}
                  </Badge>
                  {certified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                      <Award className="w-3 h-3 text-amber-600" />
                      <span>Certified</span>
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                  <span>
                    Advisor:{" "}
                    <strong className="text-slate-700">
                      {enr.advisorName ||
                        prog?.tutorName ||
                        STUDENT_DEFAULTS.fallbackAdvisorLabel}
                    </strong>
                  </span>
                  {(enr.level || enr.section) && (
                    <>
                      <span>·</span>
                      <span className="font-semibold text-sky-700">
                        {[enr.level, enr.section].filter(Boolean).join(" · ")}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="text-base font-black font-mono text-sky-700">
                  {pct}%
                </div>
                <div className="text-[11px] text-slate-400">
                  {completed}/{total} modules completed
                </div>
              </div>
            </div>

            <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  pct === 100 ? "bg-emerald-500" : "bg-sky-500"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>

            {prog?.syllabus && prog.syllabus.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Syllabus Modules
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {prog.syllabus.map((mod, idx) => {
                    const st = mod.status || "pending";
                    return (
                      <div
                        key={idx}
                        className="px-3 py-2.5 rounded-xl bg-white border border-slate-200/70 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-semibold text-slate-800 truncate">
                          {idx + 1}. {mod.title}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${
                            st === "completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : st === "in_progress"
                                ? "bg-sky-50 text-sky-700 border-sky-200"
                                : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {st === "completed" && (
                            <CheckCircle2 className="w-3 h-3" />
                          )}
                          {st === "in_progress" && (
                            <Clock className="w-3 h-3" />
                          )}
                          {st === "pending" && (
                            <Circle className="w-2.5 h-2.5" />
                          )}
                          <span>
                            {st === "completed"
                              ? "Done"
                              : st === "in_progress"
                                ? "Active"
                                : "Pending"}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
