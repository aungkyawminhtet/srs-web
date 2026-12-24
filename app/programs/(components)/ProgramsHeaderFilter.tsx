"use client";

import React from "react";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PROGRAMS_HERO,
  PROGRAM_FORMAT_OPTIONS,
  PROGRAM_GRADE_CATEGORIES,
  type ProgramGradeCategoryId,
} from "@/constants/programs";

interface ProgramsHeaderFilterProps {
  searchTerm: string;
  activeCategory: ProgramGradeCategoryId;
  selectedFormat: string;
  filteredCount: number;
  isLoading: boolean;
  onSearchChange: (val: string) => void;
  onCategoryChange: (cat: ProgramGradeCategoryId) => void;
  onFormatChange: (fmt: string) => void;
}

export function ProgramsHeaderFilter({
  searchTerm,
  activeCategory,
  selectedFormat,
  filteredCount,
  isLoading,
  onSearchChange,
  onCategoryChange,
  onFormatChange,
}: ProgramsHeaderFilterProps) {
  return (
    <section className="pt-12 pb-10 bg-[#FBFBFA] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-3 font-mono">
          {PROGRAMS_HERO.eyebrow}
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
          {PROGRAMS_HERO.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
          {PROGRAMS_HERO.description}
        </p>

        {/* Search & Filter Bar */}
        <div className="mt-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={PROGRAMS_HERO.searchPlaceholder}
                className="w-full bg-white border border-slate-200 rounded-full pl-11 pr-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C] transition-all shadow-2xs"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Select
                value={selectedFormat}
                onValueChange={(val) => val && onFormatChange(val)}
              >
                <SelectTrigger className="bg-white border-slate-200 rounded-full px-4 text-xs sm:text-sm font-medium text-slate-700 h-11">
                  <SelectValue placeholder={PROGRAM_FORMAT_OPTIONS[0].label} />
                </SelectTrigger>
                <SelectContent>
                  {PROGRAM_FORMAT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Grade category filter pills & count */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {PROGRAM_GRADE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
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
                ? PROGRAMS_HERO.loadingCountText
                : `${filteredCount} ${filteredCount === 1 ? "program" : "programs"} • ${PROGRAMS_HERO.countSuffix}`}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
