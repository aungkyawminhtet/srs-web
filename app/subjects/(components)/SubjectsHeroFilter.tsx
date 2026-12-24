"use client";

import React from "react";
import { SUBJECT_CATEGORIES, SUBJECTS_HERO } from "@/constants/subjects";

interface SubjectsHeroFilterProps {
  activeCategory: string;
  filteredCount: number;
  isLoading: boolean;
  onCategoryChange: (categoryId: string) => void;
}

export function SubjectsHeroFilter({
  activeCategory,
  filteredCount,
  isLoading,
  onCategoryChange,
}: SubjectsHeroFilterProps) {
  return (
    <section className="pt-12 pb-10 border-b border-sky-100/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-3 font-mono">
          {SUBJECTS_HERO.eyebrow}
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
          {SUBJECTS_HERO.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed mb-8">
          {SUBJECTS_HERO.description}
        </p>

        {/* Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {SUBJECT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeCategory === cat.id
                    ? "bg-[#0B1E2B] text-white shadow-2xs"
                    : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 font-medium">
            {isLoading
              ? SUBJECTS_HERO.loadingText
              : `${filteredCount} verified subject ${filteredCount === 1 ? "track" : "tracks"} • ${SUBJECTS_HERO.countSuffix}`}
          </div>
        </div>
      </div>
    </section>
  );
}
