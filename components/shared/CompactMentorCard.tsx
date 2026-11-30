"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Star } from "lucide-react";
import type { TutorItem } from "@/lib/api/types";

interface CompactMentorCardProps {
  tutor: TutorItem;
  highlightSubject?: string;
}

export function CompactMentorCard({
  tutor,
  highlightSubject,
}: CompactMentorCardProps) {
  const initials = (tutor.name || "Mentor")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const specs =
    tutor.specialization && tutor.specialization.length > 0
      ? tutor.specialization
      : tutor.subject
      ? [tutor.subject]
      : [];

  const primaryTrack =
    highlightSubject ||
    specs[0] ||
    tutor.title ||
    tutor.role ||
    "Academic Mentor";

  const roleSubtitle =
    tutor.title || tutor.role || "Certified Academic Instructor";

  const bioText =
    tutor.bio ||
    `${roleSubtitle} guiding learners with structured 1-on-1 feedback and practical problem-solving.`;

  return (
    <Link
      href={`/tutors/${tutor._id}`}
      className="group block rounded-2xl bg-slate-50/60 hover:bg-white dark:bg-[#162838] dark:hover:bg-[#1b3145] border border-slate-200/90 dark:border-slate-700/80 hover:border-[#0A5C4C]/50 dark:hover:border-emerald-500/50 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all duration-200"
    >
      {/* Top Row: Avatar + Badge, Name & Track, Action Icon */}
      <div className="flex items-start justify-between gap-3.5">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-[#EAF5F2] dark:bg-emerald-950/70 text-[#0A5C4C] dark:text-emerald-300 font-extrabold text-sm flex items-center justify-center ring-2 ring-slate-100 dark:ring-slate-700">
              {tutor.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tutor.avatar}
                  alt={tutor.name}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            {/* Floating Verified Mentor Badge */}
            <span
              className="absolute -top-0.5 -right-1 w-6 h-6 rounded-full bg-white dark:bg-[#192b3c] border border-slate-200/90 dark:border-slate-600 shadow-xs flex items-center justify-center text-[#0A5C4C] dark:text-emerald-400"
              aria-hidden="true"
            >
              <BadgeCheck className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-[#0B1E2B] dark:text-slate-100 font-display truncate group-hover:text-[#0A5C4C] dark:group-hover:text-emerald-300 transition-colors">
              {tutor.name}
            </h3>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span className="inline-flex items-center gap-1 text-[#0A5C4C] dark:text-emerald-400 font-semibold truncate max-w-[190px]">
                <ArrowRight className="w-3 h-3 shrink-0" />
                <span className="truncate">{primaryTrack}</span>
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {(tutor.rating ?? 4.9).toFixed(1)}
              </span>
              {tutor.experienceYears ? (
                <span className="text-slate-400 dark:text-slate-400">
                  ({tutor.experienceYears}y exp)
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <span className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-300 group-hover:bg-[#0A5C4C] group-hover:border-[#0A5C4C] group-hover:text-white transition-all shrink-0">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      {/* Bio Line */}
      <p className="mt-3 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
        {bioText}
      </p>

      {/* Bottom Compact Role & Subject Tags */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
          {roleSubtitle}
        </span>

        {specs.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {specs.slice(0, 2).map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-[#EAF5F2] dark:bg-emerald-950/70 text-[#0A5C4C] dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60 text-[11px] font-semibold"
              >
                {tag}
              </span>
            ))}
            {specs.length > 2 && (
              <span className="text-[11px] font-semibold text-slate-400">
                +{specs.length - 2}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
