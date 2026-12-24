"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import type { TutorItem } from "@/lib/api/types";
import { TUTOR_DETAIL_LABELS } from "@/constants/tutors";

interface TutorProfileHeroProps {
  tutor: TutorItem;
  firstName: string;
  roleLabel: string;
  languages: readonly string[];
  tutorImage: string;
}

export function TutorProfileHero({
  tutor,
  firstName,
  roleLabel,
  languages,
  tutorImage,
}: TutorProfileHeroProps) {
  return (
    <section className="py-10 md:py-14 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/3] sm:aspect-square w-full rounded-3xl overflow-hidden shadow-md border-4 border-slate-100 bg-[#EAF5F2] flex items-center justify-center">
              {tutorImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={tutorImage}
                  alt={tutor.name}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span className="text-5xl font-black text-[#0A5C4C] font-display">
                  {tutor.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col items-start">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
              {TUTOR_DETAIL_LABELS.verifiedEyebrow}
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-2 font-display">
              Meet {tutor.name}
            </h1>

            <div className="text-sm sm:text-base font-semibold text-slate-600 mb-4 flex flex-wrap items-center gap-2">
              {roleLabel && <span>{roleLabel}</span>}
              {languages.length > 0 && (
                <>
                  {roleLabel && <span>•</span>}
                  <span>{languages.join(" & ")}</span>
                </>
              )}
              {(tutor.rating != null || tutor.experienceYears != null) && (
                <>
                  {(roleLabel || languages.length > 0) && <span>•</span>}
                  <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {tutor.rating != null ? tutor.rating.toFixed(1) : ""}
                    {tutor.experienceYears != null
                      ? ` (${tutor.experienceYears} yrs exp)`
                      : ""}
                  </span>
                </>
              )}
            </div>

            {tutor.bio && (
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed mb-6">
                {tutor.bio}
              </p>
            )}

            <div className="flex flex-wrap gap-2 mb-6">
              {tutor.gradeRange && (
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  {tutor.gradeRange}
                </span>
              )}
              {tutor.education && (
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  {tutor.education}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-[#EAF5F2] text-[#0A5C4C] text-xs font-semibold">
                {TUTOR_DETAIL_LABELS.onlineMentoringBadge}
              </span>
            </div>

            <Link
              href={TUTOR_DETAIL_LABELS.consultationHref}
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-full shadow-xs hover:shadow transition-all group"
            >
              <span>Book a consultation with {firstName}</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
