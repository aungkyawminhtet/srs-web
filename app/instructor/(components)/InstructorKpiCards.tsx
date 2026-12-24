"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  INSTRUCTOR_KPI_META,
  INSTRUCTOR_OVERVIEW_EMPTY_PROGRAMS,
  type InstructorKpiMeta,
} from "@/constants/instructor/overview";

interface InstructorKpiCardsProps {
  values: Record<InstructorKpiMeta["key"], number>;
  isLoading: boolean;
  hasPrograms: boolean;
}

export function InstructorKpiCards({
  values,
  isLoading,
  hasPrograms,
}: InstructorKpiCardsProps) {
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {INSTRUCTOR_KPI_META.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-[#0A5C4C]/40 hover:shadow-sm transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {item.label}
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              {isLoading ? (
                <Skeleton className="h-8 w-16 mt-1" />
              ) : (
                <div className="flex items-end justify-between">
                  <span className="text-3xl font-black text-[#0B1E2B] font-display">
                    {values[item.key]}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#0A5C4C] transition-colors" />
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {!isLoading && !hasPrograms && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-xs text-slate-600">
          <div className="font-bold text-slate-900 text-sm">
            {INSTRUCTOR_OVERVIEW_EMPTY_PROGRAMS.title}
          </div>
          <p className="mt-1 text-slate-500">
            {INSTRUCTOR_OVERVIEW_EMPTY_PROGRAMS.description}
          </p>
        </div>
      )}
    </>
  );
}
