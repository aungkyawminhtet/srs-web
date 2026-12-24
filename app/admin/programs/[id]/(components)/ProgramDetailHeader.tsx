"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Users } from "lucide-react";

interface ProgramDetailHeaderProps {
  programId: string;
  programTitle: string;
}

export function ProgramDetailHeader({
  programId,
  programTitle,
}: ProgramDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/programs"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Programs</span>
      </Link>

      <div className="flex items-center gap-2.5">
        <Link
          href={`/admin/students?tab=students&program=${encodeURIComponent(programTitle)}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-xs font-bold transition-colors"
        >
          <Users className="w-3.5 h-3.5" />
          <span>Manage Enrolled Students</span>
        </Link>
        <Link
          href={`/programs/${programId}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs transition-colors"
        >
          <span>Public Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
