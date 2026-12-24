"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Plus } from "lucide-react";
import { COURSE_SYLLABUS_EDITOR_COPY } from "@/constants/instructor/courses";

interface CourseSyllabusHeaderProps {
  programId: string;
  programTitle: string;
  onAddModule: () => void;
}

export function CourseSyllabusHeader({
  programId,
  programTitle,
  onAddModule,
}: CourseSyllabusHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Link
          href={COURSE_SYLLABUS_EDITOR_COPY.backHref}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {programTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          href={`/programs/${programId}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-[#0A5C4C]"
        >
          <span>{COURSE_SYLLABUS_EDITOR_COPY.publicPageLabel}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={onAddModule}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{COURSE_SYLLABUS_EDITOR_COPY.addModuleLabel}</span>
        </button>
      </div>
    </div>
  );
}
