"use client";

import React from "react";
import { BookOpen } from "lucide-react";
import { ProgramCard } from "@/components/shared/ProgramCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProgramItem } from "@/lib/api/types";
import {
  SUBJECT_DETAIL_LABELS,
  buildEmptySubjectProgramsCopy,
} from "@/constants/subjects";

interface SubjectProgramsSectionProps {
  subjectTitle: string;
  programs: ProgramItem[];
  isLoading: boolean;
}

export function SubjectProgramsSection({
  subjectTitle,
  programs,
  isLoading,
}: SubjectProgramsSectionProps) {
  const emptyCopy = buildEmptySubjectProgramsCopy(subjectTitle);

  return (
    <section
      id="programs"
      className="py-12 md:py-16 bg-[#F2F8F6]/60 border-y border-[#DCEEE8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
              {SUBJECT_DETAIL_LABELS.programsEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
              Programs in {subjectTitle}
            </h2>
          </div>
          <div className="text-xs text-slate-500 font-medium">
            {programs.length} {programs.length === 1 ? "program" : "programs"}{" "}
            available
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-64 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
        ) : programs.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 max-w-lg mx-auto space-y-3">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              {emptyCopy.title}
            </h3>
            <p className="text-xs text-slate-500">{emptyCopy.description}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((program) => (
              <ProgramCard key={program._id} program={program} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
