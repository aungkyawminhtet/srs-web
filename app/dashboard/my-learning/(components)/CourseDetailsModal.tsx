"use client";

import React from "react";
import Link from "next/link";
import {
  X,
  MessageSquare,
  Award,
  CheckCircle2,
  Clock,
  Circle,
  ArrowUpRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
import { SYLLABUS_MODULE_STATUS_LABELS } from "@/constants/dashboard/my-learning";
import { computeEnrollmentProgress } from "./EnrolledCoursesTable";

interface CourseDetailsModalProps {
  enrollment: EnrollmentItem;
  program?: ProgramItem;
  onClose: () => void;
  onViewCertificate: (enr: EnrollmentItem) => void;
}

export function CourseDetailsModal({
  enrollment,
  program,
  onClose,
  onViewCertificate,
}: CourseDetailsModalProps) {
  const { pct, completed, total } = computeEnrollmentProgress(
    enrollment,
    program
  );
  const unlocked =
    pct === 100 &&
    (enrollment.status === "approved" ||
      enrollment.status === "completed" ||
      Boolean(enrollment.certificateCode));

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1.5 pr-8">
          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-800 border-emerald-200"
          >
            {program?.subject || "Enrolled Program"}
          </Badge>
          <h2 className="text-xl sm:text-2xl font-black text-[#0B1E2B] font-display">
            {enrollment.programTitle}
          </h2>
          {program?.description && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {program.description}
            </p>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <div className="text-slate-400">Course Advisor</div>
            <div className="font-bold text-slate-900 text-sm">
              {enrollment.advisorName ||
                program?.tutorName ||
                "Assigned Advisor"}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/my-learning/${enrollment._id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[#0A5C4C] font-bold hover:bg-emerald-50"
            >
              <span>Full Workspace</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={`/dashboard/messages?advisor=${encodeURIComponent(
                enrollment.advisorName || program?.tutorName || ""
              )}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] text-white font-bold"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chat</span>
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">Program Progress</span>
              <span className="font-black font-mono text-sky-700">
                {pct}%{total > 0 ? ` (${completed}/${total} modules)` : ""}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  pct === 100 ? "bg-emerald-500" : "bg-sky-500"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {unlocked && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-sky-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900">
                    Certificate of Completion Earned!
                  </div>
                  <div className="text-[11px] text-slate-600">
                    You completed all syllabus modules for this program.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onViewCertificate(enrollment)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Award className="w-3.5 h-3.5" />
                <span>View Certificate</span>
              </button>
            </div>
          )}
        </div>

        {program?.syllabus && program.syllabus.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Syllabus ({program.syllabus.length} Modules)
            </h3>
            <div className="space-y-2">
              {program.syllabus.map((mod, idx) => {
                const st = mod.status || "pending";
                const statusMeta = SYLLABUS_MODULE_STATUS_LABELS[st];
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 text-xs flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900">
                        Module {mod.moduleNumber || idx + 1}: {mod.title}
                      </div>
                      {(mod.description || mod.desc) && (
                        <div className="text-slate-500 mt-0.5">
                          {mod.description || mod.desc}
                        </div>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${statusMeta.badgeClass}`}
                    >
                      {st === "completed" && (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      {st === "in_progress" && <Clock className="w-3 h-3" />}
                      {st === "pending" && <Circle className="w-2.5 h-2.5" />}
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
