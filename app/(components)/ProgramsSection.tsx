"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, User, Users, BookOpen } from "lucide-react";
import { ProgramCard } from "@/components/shared/ProgramCard";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";
import { useProgramsQuery } from "@/hooks/api";
import { HOME_PROGRAMS_SECTION } from "@/constants/home";

export function ProgramsSection() {
  const { data: dbPrograms, isLoading } = useProgramsQuery();
  const featuredPrograms = (dbPrograms ?? []).slice(0, 3);

  return (
    <section id="programs" className="relative py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInUp className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400 block mb-2 font-mono">
              {HOME_PROGRAMS_SECTION.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight font-display">
              {HOME_PROGRAMS_SECTION.title}
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-2.5 max-w-2xl">
              {HOME_PROGRAMS_SECTION.description}
            </p>
          </div>

          <Link
            href={HOME_PROGRAMS_SECTION.ctaHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 group transition-colors"
          >
            <span>{HOME_PROGRAMS_SECTION.ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </FadeInUp>

        {/* Live Featured Programs Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-16">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="p-6 space-y-4">
                <Skeleton className="w-11 h-11 rounded-2xl" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : featuredPrograms.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-16">
            {featuredPrograms.map((program) => (
              <StaggerItem key={program._id}>
                <ProgramCard program={program} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="py-12 text-center mb-14">
            <BookOpen className="w-7 h-7 text-sky-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {HOME_PROGRAMS_SECTION.emptyState}
            </p>
          </div>
        )}

        {/* Open Editorial Split for Delivery Formats (No Heavy Outer Boxes) */}
        <div className="pt-10 border-t border-slate-200/70 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
          <div className="flex items-start gap-5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-sky-500/20">
              <User className="w-5 h-5" />
            </div>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 font-display">
                  {HOME_PROGRAMS_SECTION.formats.oneToOne.title}
                </h3>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300">
                  {HOME_PROGRAMS_SECTION.formats.oneToOne.badge}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                {HOME_PROGRAMS_SECTION.formats.oneToOne.description}
              </p>
              <Link
                href={HOME_PROGRAMS_SECTION.formats.oneToOne.ctaHref}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 pt-1 group"
              >
                <span>{HOME_PROGRAMS_SECTION.formats.oneToOne.ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="flex items-start gap-5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
              <Users className="w-5 h-5" />
            </div>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 font-display">
                  {HOME_PROGRAMS_SECTION.formats.smallGroup.title}
                </h3>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                  {HOME_PROGRAMS_SECTION.formats.smallGroup.badge}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                {HOME_PROGRAMS_SECTION.formats.smallGroup.description}
              </p>
              <Link
                href={HOME_PROGRAMS_SECTION.formats.smallGroup.ctaHref}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 pt-1 group"
              >
                <span>{HOME_PROGRAMS_SECTION.formats.smallGroup.ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
