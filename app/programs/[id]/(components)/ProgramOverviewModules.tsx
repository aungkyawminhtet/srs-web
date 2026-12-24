"use client";

import React from "react";
import {
  CourseOutlineAccordion,
  type CourseModuleItem,
} from "@/components/programs/CourseOutlineAccordion";
import { PROGRAM_DETAIL_LABELS } from "@/constants/programs";

interface ProgramOverviewModulesProps {
  modules: CourseModuleItem[];
}

export function ProgramOverviewModules({
  modules,
}: ProgramOverviewModulesProps) {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs">
      <div className="mb-6">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1 font-mono">
          {PROGRAM_DETAIL_LABELS.curriculumEyebrow}
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display mb-1.5">
          {PROGRAM_DETAIL_LABELS.curriculumTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600">
          {PROGRAM_DETAIL_LABELS.curriculumDescription}
        </p>
      </div>

      <CourseOutlineAccordion modules={modules} />
    </div>
  );
}
