"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TUTOR_LANGUAGE_OPTIONS, TUTORS_HERO } from "@/constants/tutors";

interface TutorsHeroFilterProps {
  searchTerm: string;
  selectedSubject: string;
  selectedLanguage: string;
  subjectFilterOptions: string[];
  filteredCount: number;
  isLoading: boolean;
  onSearchChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
}

export function TutorsHeroFilter({
  searchTerm,
  selectedSubject,
  selectedLanguage,
  subjectFilterOptions,
  filteredCount,
  isLoading,
  onSearchChange,
  onSubjectChange,
  onLanguageChange,
}: TutorsHeroFilterProps) {
  return (
    <section className="pt-12 pb-10 border-b border-sky-100/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-3 font-mono">
          {TUTORS_HERO.eyebrow}
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
          {TUTORS_HERO.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed mb-8">
          {TUTORS_HERO.description}
        </p>

        {/* Search & Filter Bar */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={TUTORS_HERO.searchPlaceholder}
                className="w-full bg-white border border-slate-200 rounded-full pl-11 pr-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C] transition-all shadow-2xs"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Select
                value={selectedSubject}
                onValueChange={(val) => val && onSubjectChange(val)}
              >
                <SelectTrigger className="bg-white border-slate-200 rounded-full px-4 text-xs sm:text-sm font-medium text-slate-700 h-11">
                  <SelectValue placeholder={TUTORS_HERO.subjectAllLabel} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {TUTORS_HERO.subjectAllLabel}
                  </SelectItem>
                  {subjectFilterOptions.map((sub) => (
                    <SelectItem key={sub} value={sub}>
                      {sub}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedLanguage}
                onValueChange={(val) => val && onLanguageChange(val)}
              >
                <SelectTrigger className="bg-white border-slate-200 rounded-full px-4 text-xs sm:text-sm font-medium text-slate-700 h-11">
                  <SelectValue
                    placeholder={TUTOR_LANGUAGE_OPTIONS[0]?.label}
                  />
                </SelectTrigger>
                <SelectContent>
                  {TUTOR_LANGUAGE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 font-medium pt-1">
            <span>
              {isLoading
                ? TUTORS_HERO.loadingText
                : `${filteredCount} verified tutor ${filteredCount === 1 ? "profile" : "profiles"}`}
            </span>
            <Link
              href={TUTORS_HERO.customMatchHref}
              className="text-[#0A5C4C] font-bold hover:underline inline-flex items-center gap-1"
            >
              <span>{TUTORS_HERO.customMatchLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
