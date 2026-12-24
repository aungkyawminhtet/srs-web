"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

interface AttendanceDetailHeaderProps {
  studentId?: string;
  programId?: string;
}

export function AttendanceDetailHeader({
  studentId,
  programId,
}: AttendanceDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/attendance"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0A5C4C] bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Attendance &amp; Progress</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        {studentId && (
          <Link
            href={`/admin/students/${encodeURIComponent(studentId)}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs transition-colors"
          >
            <span>Student Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
        {programId && (
          <Link
            href={`/admin/programs/${programId}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <span>Program Detail</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
