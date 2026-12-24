"use client";

import React from "react";
import { Plus } from "lucide-react";
import {
  INSTRUCTOR_ASSIGNMENTS_HEADER,
  INSTRUCTOR_ASSIGNMENTS_KPIS,
} from "@/constants/instructor/assignments";

interface InstructorAssignmentsHeaderProps {
  hasPrograms: boolean;
  onOpenCreate: () => void;
  kpiValues: {
    posted: number;
    submissions: number;
    graded: number;
  };
}

export function InstructorAssignmentsHeader({
  hasPrograms,
  onOpenCreate,
  kpiValues,
}: InstructorAssignmentsHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            {INSTRUCTOR_ASSIGNMENTS_HEADER.title}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {INSTRUCTOR_ASSIGNMENTS_HEADER.subtitle}
          </p>
        </div>

        <button
          type="button"
          disabled={!hasPrograms}
          onClick={onOpenCreate}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{INSTRUCTOR_ASSIGNMENTS_HEADER.createButtonLabel}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {INSTRUCTOR_ASSIGNMENTS_KPIS.map((kpi) => (
          <div
            key={kpi.key}
            className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {kpi.label}
            </div>
            <div
              className={`text-2xl font-black mt-1 font-display ${kpi.valueClass}`}
            >
              {kpiValues[kpi.key]}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
