"use client";

import React from "react";
import { BookOpen } from "lucide-react";
import { SubjectCard } from "@/components/shared/SubjectCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { SubjectItem } from "@/lib/api/types";
import { SUBJECTS_EMPTY_STATES } from "@/constants/subjects";

interface SubjectsGridProps {
  subjects: SubjectItem[];
  totalSubjectsCount: number;
  activeCategory: string;
  isLoading: boolean;
  onResetCategory: () => void;
}

export function SubjectsGrid({
  subjects,
  totalSubjectsCount,
  activeCategory,
  isLoading,
  onResetCategory,
}: SubjectsGridProps) {
  return (
    <section className="py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-[#F2F8F6]/70 rounded-3xl p-7 sm:p-8 border border-[#CCE8E0] space-y-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-xl" />
                  <Skeleton className="h-6 w-48" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="space-y-2 pt-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <Skeleton className="h-6 w-32 pt-4" />
              </div>
            ))}
          </div>
        ) : subjects.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              {totalSubjectsCount === 0
                ? SUBJECTS_EMPTY_STATES.noPublishedTitle
                : SUBJECTS_EMPTY_STATES.noMatchTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {totalSubjectsCount === 0
                ? SUBJECTS_EMPTY_STATES.noPublishedDescription
                : SUBJECTS_EMPTY_STATES.noMatchDescription}
            </p>
            {activeCategory !== "all" && (
              <div>
                <button
                  onClick={onResetCategory}
                  className="px-4 py-2 rounded-full bg-[#0A5C4C] text-white text-xs font-bold hover:bg-[#08483b] transition-all cursor-pointer"
                >
                  {SUBJECTS_EMPTY_STATES.viewAllLabel}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject._id || subject.code}
                subject={subject}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
