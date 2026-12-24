"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Code2,
  Dna,
  FlaskConical,
  GraduationCap,
  Target,
  TrendingUp,
} from "lucide-react";
import type { SubjectItem } from "@/lib/api/types";
import { SUBJECT_DETAIL_LABELS } from "@/constants/subjects";

const ICON_MAP: Record<string, React.ElementType> = {
  Calculator,
  FlaskConical,
  BookOpen,
  Code2,
  Target,
  GraduationCap,
  TrendingUp,
  Dna,
  Award,
  Sparkles: Award,
};

interface SubjectDetailHeroProps {
  subject: SubjectItem;
  subjectTitle: string;
  programsCount: number;
}

export function SubjectDetailHero({
  subject,
  subjectTitle,
  programsCount,
}: SubjectDetailHeroProps) {
  const IconComponent =
    ICON_MAP[subject.icon || subject.iconName || ""] || BookOpen;
  const gradeLabel = subject.gradeLevel || SUBJECT_DETAIL_LABELS.defaultGradeLevel;

  return (
    <section className="py-10 md:py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shadow-xs"
                style={subject.color ? { color: subject.color } : undefined}
              >
                <IconComponent className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
                  {subject.category || SUBJECT_DETAIL_LABELS.defaultCategory} ·{" "}
                  {subject.code}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {gradeLabel} • {SUBJECT_DETAIL_LABELS.formatSuffix}
                </span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight font-display">
              {subjectTitle}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
              {subject.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <a
                href="#programs"
                className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-full shadow-xs hover:shadow transition-all group"
              >
                <span>View {subjectTitle} programs</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
              <Link
                href={SUBJECT_DETAIL_LABELS.consultationHref}
                className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm sm:text-base px-6 py-3.5 rounded-full transition-all"
              >
                <span>{SUBJECT_DETAIL_LABELS.consultationCtaLabel}</span>
              </Link>
            </div>
          </div>

          {/* Quick Highlight Box */}
          <div className="lg:col-span-4 bg-[#F2F8F6] rounded-3xl p-6 sm:p-7 border border-[#CCE8E0] shadow-xs space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono block">
              {SUBJECT_DETAIL_LABELS.atAGlanceEyebrow}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 font-display">
              {subjectTitle} {SUBJECT_DETAIL_LABELS.pathwaySuffix}
            </h3>

            <ul className="space-y-3 pt-2">
              {SUBJECT_DETAIL_LABELS.atAGlanceBullets.map((bullet, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-[#CCE8E0]/70 flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>{programsCount} dedicated programs</span>
              <span>•</span>
              <span>{gradeLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
