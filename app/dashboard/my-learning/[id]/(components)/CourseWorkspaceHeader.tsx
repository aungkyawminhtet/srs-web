"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Award, MessageSquare, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
import { COURSE_WORKSPACE_LABELS } from "@/constants/dashboard/my-learning";

interface CourseWorkspaceHeaderProps {
  enrollment: EnrollmentItem;
  program?: ProgramItem;
  progressPercent: number;
  hasCertificate: boolean;
  onOpenCertificate: () => void;
}

export function CourseWorkspaceHeader({
  enrollment,
  program,
  progressPercent,
  hasCertificate,
  onOpenCertificate,
}: CourseWorkspaceHeaderProps) {
  const advisorName =
    enrollment.advisorName || program?.tutorName || "Assigned Advisor";
  const subject = program?.subject || program?.category || "General Program";

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={COURSE_WORKSPACE_LABELS.backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0A5C4C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{COURSE_WORKSPACE_LABELS.backLabel}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-800 border-emerald-200"
          >
            {subject}
          </Badge>
          <Badge
            variant="outline"
            className={
              enrollment.status === "approved" ||
              enrollment.status === "completed"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                : enrollment.status === "rejected"
                ? "bg-rose-50 text-rose-700 border-rose-200 capitalize"
                : "bg-amber-50 text-amber-800 border-amber-200 capitalize"
            }
          >
            {progressPercent === 100 && enrollment.status === "approved"
              ? "Completed"
              : enrollment.status}
          </Badge>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            {enrollment.programTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span>
              Advisor: <strong className="text-slate-800">{advisorName}</strong>
            </span>
            {(enrollment.level || enrollment.section) && (
              <span>
                · {[enrollment.level, enrollment.section].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
          {program?.description && (
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed pt-1">
              {program.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasCertificate && (
            <button
              type="button"
              onClick={onOpenCertificate}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Award className="w-4 h-4" />
              <span>Certificate</span>
            </button>
          )}

          <Link
            href="/dashboard/schedule"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Schedule</span>
          </Link>

          <Link
            href={`/dashboard/messages?advisor=${encodeURIComponent(advisorName)}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Message Advisor</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
