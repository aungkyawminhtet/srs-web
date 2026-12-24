"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Code2,
  FlaskConical,
  GraduationCap,
  PenTool,
  Shapes,
  Target,
  TrendingUp,
} from "lucide-react";
import type { ProgramItem } from "@/lib/api/types";
import { PROGRAM_DETAIL_LABELS } from "@/constants/programs";

const PROGRAM_ICON_MAP: Record<string, React.ElementType> = {
  Calculator,
  TrendingUp,
  FlaskConical,
  BookOpen,
  Code2,
  PenTool,
  Shapes,
  Target,
  GraduationCap,
};

interface ProgramDetailHeroProps {
  program: ProgramItem;
  subjectLabel: string;
  subjectHref: string | null;
  gradesLabel: string;
  learningOutcomes: string[];
}

export function ProgramDetailHero({
  program,
  subjectLabel,
  subjectHref,
  gradesLabel,
  learningOutcomes,
}: ProgramDetailHeroProps) {
  const IconComponent =
    (program.iconName && PROGRAM_ICON_MAP[program.iconName]) || BookOpen;
  const programSlugOrId = program._id;

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-2xs">
      {program.thumbnail && (
        <div className="w-full h-56 sm:h-72 bg-slate-100 border-b border-slate-100 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={program.thumbnail}
            alt={program.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shadow-xs">
            <IconComponent className="w-5 h-5" />
          </div>
          {subjectHref ? (
            <Link
              href={subjectHref}
              className="px-3 py-1 rounded-full bg-[#EAF5F2] hover:bg-[#d8ede7] text-[#0A5C4C] text-xs font-bold font-mono tracking-wide uppercase transition-colors inline-flex items-center gap-1"
            >
              <span>{subjectLabel}</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          ) : (
            <span className="px-3 py-1 rounded-full bg-[#EAF5F2] text-[#0A5C4C] text-xs font-bold font-mono tracking-wide uppercase">
              {subjectLabel}
            </span>
          )}
          {gradesLabel && (
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              {gradesLabel.toLowerCase().startsWith("grade") ||
              gradesLabel.toLowerCase().startsWith("age") ||
              gradesLabel.toLowerCase().startsWith("level") ||
              gradesLabel.toLowerCase().startsWith("all")
                ? gradesLabel
                : `Grades ${gradesLabel}`}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] tracking-tight leading-tight font-display mb-2">
            {program.title}
          </h1>
          {program.headline && program.headline !== program.description && (
            <p className="text-base sm:text-lg font-medium text-[#0A5C4C] leading-snug">
              {program.headline}
            </p>
          )}
        </div>

        {(program.overview || program.description) && (
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {program.overview || program.description}
          </p>
        )}

        {/* Key Skills Checklist */}
        {learningOutcomes.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              {PROGRAM_DETAIL_LABELS.masteryHeading}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {learningOutcomes.map((outcome) => (
                <div
                  key={outcome}
                  className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                  <span>{outcome}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <Link
              href={`/dashboard/enrollment?program=${programSlugOrId}`}
              className="inline-flex items-center justify-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white font-bold text-sm sm:text-base py-3.5 px-6 rounded-full shadow-xs hover:shadow transition-all group w-full sm:w-auto"
            >
              <span>{PROGRAM_DETAIL_LABELS.enrollCtaLabel}</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            <Link
              href={`/consultation?program=${programSlugOrId}`}
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#EAF5F2] text-[#0A5C4C] border-2 border-[#0A5C4C] font-bold text-sm sm:text-base py-3.5 px-6 rounded-full transition-all text-center w-full sm:w-auto"
            >
              <span>{PROGRAM_DETAIL_LABELS.consultationCtaLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
