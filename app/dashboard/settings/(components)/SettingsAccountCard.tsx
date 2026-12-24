"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, User } from "lucide-react";
import { STUDENT_SETTINGS_COPY } from "@/constants/dashboard/settings";

interface SettingsAccountCardProps {
  studentId: string;
  studentName: string;
  studentEmail: string;
}

export function SettingsAccountCard({
  studentId,
  studentName,
  studentEmail,
}: SettingsAccountCardProps) {
  return (
    <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
      <div className="flex items-center gap-2.5">
        <User className="w-4 h-4 text-[#0A5C4C]" />
        <h2 className="text-base font-bold text-slate-900 font-display">
          {STUDENT_SETTINGS_COPY.accountSectionTitle}
        </h2>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4">
        <div className="space-y-0.5 min-w-0">
          {studentId && (
            <div className="text-xs font-bold font-mono text-[#0A5C4C] dark:text-emerald-400">
              {studentId}
            </div>
          )}
          <div className="text-sm font-bold text-slate-900 truncate">
            {studentName}
          </div>
          {studentEmail && (
            <div className="text-xs text-slate-500 truncate">
              {studentEmail}
            </div>
          )}
        </div>

        <Link
          href={STUDENT_SETTINGS_COPY.editProfileHref}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0A5C4C] hover:bg-emerald-50 shrink-0"
        >
          <span>{STUDENT_SETTINGS_COPY.editProfileLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
