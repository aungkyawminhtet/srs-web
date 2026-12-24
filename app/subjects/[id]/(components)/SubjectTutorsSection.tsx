"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CompactMentorCard } from "@/components/shared/CompactMentorCard";
import type { TutorItem } from "@/lib/api/types";
import { SUBJECT_DETAIL_LABELS } from "@/constants/subjects";

interface SubjectTutorsSectionProps {
  subjectTitle: string;
  tutors: TutorItem[];
}

export function SubjectTutorsSection({
  subjectTitle,
  tutors,
}: SubjectTutorsSectionProps) {
  if (tutors.length === 0) return null;

  return (
    <section className="py-12 md:py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
              {SUBJECT_DETAIL_LABELS.tutorsEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
              Our {subjectTitle} tutors
            </h2>
          </div>
          <Link
            href={SUBJECT_DETAIL_LABELS.tutorsHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A5C4C] hover:text-[#08483b] group"
          >
            <span>{SUBJECT_DETAIL_LABELS.browseAllTutorsLabel}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {tutors.map((tutor) => (
            <CompactMentorCard
              key={tutor._id}
              tutor={tutor}
              highlightSubject={subjectTitle}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
