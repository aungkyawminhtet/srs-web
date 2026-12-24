"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CompactMentorCard } from "@/components/shared/CompactMentorCard";
import type { TutorItem } from "@/lib/api/types";
import { PROGRAM_DETAIL_LABELS } from "@/constants/programs";

interface ProgramMentorsSectionProps {
  tutors: TutorItem[];
  subjectLabel: string;
}

export function ProgramMentorsSection({
  tutors,
  subjectLabel,
}: ProgramMentorsSectionProps) {
  if (tutors.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1 font-mono">
            {PROGRAM_DETAIL_LABELS.mentorsEyebrow}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            {PROGRAM_DETAIL_LABELS.mentorsTitle}
          </h2>
        </div>
        <Link
          href="/tutors"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0A5C4C] hover:text-[#08483b] group"
        >
          <span>{PROGRAM_DETAIL_LABELS.allTutorsLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {tutors.slice(0, 4).map((tutor) => (
          <CompactMentorCard
            key={tutor._id}
            tutor={tutor}
            highlightSubject={subjectLabel}
          />
        ))}
      </div>
    </div>
  );
}
