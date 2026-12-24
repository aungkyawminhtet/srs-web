"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { ProgramItem, TutorItem } from "@/lib/api/types";
import {
  TUTOR_DETAIL_LABELS,
  buildTutorSubjectDescription,
} from "@/constants/tutors";

interface TutorExpertiseScheduleProps {
  tutor: TutorItem;
  firstName: string;
  specs: readonly string[];
  availabilitySlots: readonly string[];
  allPrograms: ProgramItem[];
}

export function TutorExpertiseSchedule({
  tutor,
  firstName,
  specs,
  availabilitySlots,
  allPrograms,
}: TutorExpertiseScheduleProps) {
  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-10">
          {/* Specializations */}
          <div className="space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
              {TUTOR_DETAIL_LABELS.expertiseEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              Subjects {firstName} teaches
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {specs.map((sub, idx) => {
                const matchedProg = allPrograms.find((p) =>
                  (p.subject || p.title || "")
                    .toLowerCase()
                    .includes(sub.toLowerCase()),
                );
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between"
                  >
                    <div>
                      {tutor.gradeRange && (
                        <span className="text-[10px] font-semibold text-slate-400 block mb-1">
                          {tutor.gradeRange}
                        </span>
                      )}
                      <h4 className="text-base font-bold text-slate-900 mb-2">
                        {sub}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        {buildTutorSubjectDescription(sub)}
                      </p>
                    </div>
                    <Link
                      href={
                        matchedProg
                          ? `/programs/${matchedProg._id}`
                          : TUTOR_DETAIL_LABELS.programsFallbackHref
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0A5C4C] hover:underline"
                    >
                      <span>{TUTOR_DETAIL_LABELS.exploreProgramsLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-4 pt-6 border-t border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
              {TUTOR_DETAIL_LABELS.availabilityEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              {TUTOR_DETAIL_LABELS.availabilityTitle}
            </h2>

            <div className="space-y-2.5">
              {availabilitySlots.map((slot, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#0A5C4C]" />
                    <span>{slot}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px]">
                    {TUTOR_DETAIL_LABELS.slotFormatBadge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
