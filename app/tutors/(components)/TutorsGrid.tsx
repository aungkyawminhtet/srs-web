"use client";

import React from "react";
import { GraduationCap } from "lucide-react";
import { TutorCard } from "@/components/shared/TutorCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { TutorItem } from "@/lib/api/types";
import { TUTORS_EMPTY_STATES } from "@/constants/tutors";

interface TutorsGridProps {
  tutors: TutorItem[];
  totalTutorsCount: number;
  hasActiveFilters: boolean;
  isLoading: boolean;
  onResetFilters: () => void;
}

export function TutorsGrid({
  tutors,
  totalTutorsCount,
  hasActiveFilters,
  isLoading,
  onResetFilters,
}: TutorsGridProps) {
  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 p-0 shadow-xs"
              >
                <Skeleton className="aspect-[4/3] w-full" />
                <div className="p-6 space-y-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-28" />
                  <div className="flex gap-2 pt-2">
                    <Skeleton className="h-6 w-20 rounded-lg" />
                    <Skeleton className="h-6 w-20 rounded-lg" />
                  </div>
                  <Skeleton className="h-12 w-full rounded-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : tutors.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <GraduationCap className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 font-display">
              {totalTutorsCount === 0
                ? TUTORS_EMPTY_STATES.noPublishedTitle
                : TUTORS_EMPTY_STATES.noMatchTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              {totalTutorsCount === 0
                ? TUTORS_EMPTY_STATES.noPublishedDescription
                : TUTORS_EMPTY_STATES.noMatchDescription}
            </p>
            {hasActiveFilters && (
              <div className="pt-2">
                <button
                  onClick={onResetFilters}
                  className="px-5 py-2.5 rounded-full bg-[#0A5C4C] text-white text-xs font-bold hover:bg-[#08483b] transition-all cursor-pointer"
                >
                  {TUTORS_EMPTY_STATES.resetButtonLabel}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {tutors.map((tutor) => (
              <TutorCard key={tutor._id} tutor={tutor} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
