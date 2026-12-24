"use client";

import React from "react";
import { Award } from "lucide-react";
import type { EnrollmentItem } from "@/lib/api/types";
import type { EnrollmentProgressInfo } from "./StudentCoursesSection";

interface StudentCertificatesSectionProps {
  enrollments: EnrollmentItem[];
  computeProgress: (enr: EnrollmentItem) => EnrollmentProgressInfo;
  hasCertificate: (enr: EnrollmentItem) => boolean;
  onViewCertificate: (enr: EnrollmentItem) => void;
}

export function StudentCertificatesSection({
  enrollments,
  computeProgress,
  hasCertificate,
  onViewCertificate,
}: StudentCertificatesSectionProps) {
  return (
    <div className="space-y-3">
      {enrollments.map((enr) => {
        const { pct, completed, total } = computeProgress(enr);
        const unlocked = hasCertificate(enr);
        return (
          <div
            key={enr._id}
            className={`p-4 sm:p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
              unlocked
                ? "bg-gradient-to-r from-amber-50/80 to-sky-50/70 border-amber-200"
                : "bg-slate-50 border-slate-200/80"
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  unlocked
                    ? "bg-amber-100 text-amber-700"
                    : "bg-slate-200/70 text-slate-400"
                }`}
              >
                <Award className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-black text-slate-900 truncate">
                  {enr.programTitle}
                </div>
                {unlocked ? (
                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="font-mono font-bold text-amber-800">
                      {enr.certificateCode ||
                        `CERT-${new Date().getFullYear()}-${String(enr._id).slice(-6).toUpperCase()}`}
                    </span>
                    {enr.certificateIssuedAt && (
                      <span>
                        · Issued{" "}
                        {new Date(enr.certificateIssuedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 mt-0.5">
                    {pct}% complete ({completed}/{total} modules) — unlocks
                    automatically at 100%
                  </div>
                )}
              </div>
            </div>

            {unlocked ? (
              <button
                type="button"
                onClick={() => onViewCertificate(enr)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>View / Print Certificate</span>
              </button>
            ) : (
              <span className="px-3 py-1 rounded-full bg-slate-200/70 text-slate-600 text-[11px] font-bold">
                Locked ({pct}%)
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
