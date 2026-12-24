"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { INSTRUCTOR_OVERVIEW_HEADER } from "@/constants/instructor/overview";

export function InstructorOverviewHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {INSTRUCTOR_OVERVIEW_HEADER.title}
      </h1>

      <div className="flex items-center gap-2">
        <Link
          href={INSTRUCTOR_OVERVIEW_HEADER.coursesHref}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>{INSTRUCTOR_OVERVIEW_HEADER.coursesLabel}</span>
        </Link>
        <Link
          href={INSTRUCTOR_OVERVIEW_HEADER.postAssignmentHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{INSTRUCTOR_OVERVIEW_HEADER.postAssignmentLabel}</span>
        </Link>
      </div>
    </div>
  );
}
