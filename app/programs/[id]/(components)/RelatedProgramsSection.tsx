"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProgramCard } from "@/components/shared/ProgramCard";
import type { ProgramItem } from "@/lib/api/types";
import { PROGRAM_DETAIL_LABELS } from "@/constants/programs";

interface RelatedProgramsSectionProps {
  programs: ProgramItem[];
}

export function RelatedProgramsSection({
  programs,
}: RelatedProgramsSectionProps) {
  if (programs.length === 0) return null;

  return (
    <section className="py-12 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1 font-mono">
              {PROGRAM_DETAIL_LABELS.relatedEyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
              {PROGRAM_DETAIL_LABELS.relatedTitle}
            </h2>
          </div>
          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0A5C4C] hover:text-[#08483b] group"
          >
            <span>{PROGRAM_DETAIL_LABELS.viewDirectoryLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {programs.map((p) => (
            <ProgramCard key={p._id} program={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
