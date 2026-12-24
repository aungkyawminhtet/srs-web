"use client";

import React from "react";
import { BookOpen, User, Users } from "lucide-react";
import { ProgramCard } from "@/components/shared/ProgramCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProgramItem } from "@/lib/api/types";
import {
  PROGRAMS_DELIVERY_FORMATS,
  PROGRAMS_EMPTY_STATES,
  PROGRAMS_HERO,
} from "@/constants/programs";

interface ProgramsGridProps {
  programs: ProgramItem[];
  totalProgramsCount: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function ProgramsGrid({
  programs,
  totalProgramsCount,
  isLoading,
  hasActiveFilters,
  onResetFilters,
}: ProgramsGridProps) {
  return (
    <>
      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton className="w-11 h-11 rounded-2xl" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-32 pt-2" />
                  <div className="pt-4 border-t border-slate-100">
                    <Skeleton className="h-5 w-36" />
                  </div>
                </div>
              ))}
            </div>
          ) : programs.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs max-w-xl mx-auto space-y-4">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-display">
                {totalProgramsCount === 0
                  ? PROGRAMS_EMPTY_STATES.noPublishedTitle
                  : PROGRAMS_EMPTY_STATES.noMatchTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                {totalProgramsCount === 0
                  ? PROGRAMS_EMPTY_STATES.noPublishedDescription
                  : PROGRAMS_EMPTY_STATES.noMatchDescription}
              </p>
              {hasActiveFilters && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="px-5 py-2.5 rounded-full bg-[#0A5C4C] text-white text-xs font-bold hover:bg-[#08483b] transition-all cursor-pointer"
                  >
                    {PROGRAMS_EMPTY_STATES.resetButtonLabel}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((program) => (
                <ProgramCard key={program._id} program={program} />
              ))}
            </div>
          )}

          <div className="mt-8 text-center text-xs text-slate-400 italic">
            {PROGRAMS_HERO.gradeRangeDisclaimer}
          </div>
        </div>
      </section>

      {/* Delivery Formats Section */}
      <section className="py-12 bg-[#F2F8F6]/60 border-y border-[#DCEEE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
                {PROGRAMS_DELIVERY_FORMATS.eyebrow}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E2B] tracking-tight mb-3 font-display">
                {PROGRAMS_DELIVERY_FORMATS.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {PROGRAMS_DELIVERY_FORMATS.description}
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white rounded-3xl p-6 border border-[#CCE8E0] shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center mb-4">
                  <User className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {PROGRAMS_DELIVERY_FORMATS.oneToOne.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {PROGRAMS_DELIVERY_FORMATS.oneToOne.description}
                </p>
                <span className="text-[11px] font-bold text-[#0A5C4C]">
                  {PROGRAMS_DELIVERY_FORMATS.oneToOne.tagline}
                </span>
              </div>

              <div className="bg-[#FEF6E9] rounded-3xl p-6 border border-[#F8E2C1] shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {PROGRAMS_DELIVERY_FORMATS.smallGroup.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {PROGRAMS_DELIVERY_FORMATS.smallGroup.description}
                </p>
                <span className="text-[11px] font-bold text-amber-800">
                  {PROGRAMS_DELIVERY_FORMATS.smallGroup.tagline}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
