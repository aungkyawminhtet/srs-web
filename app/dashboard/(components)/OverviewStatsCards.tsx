"use client";

import React from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_KPI_META } from "@/constants/dashboard/overview";

interface OverviewStatsCardsProps {
  counts: {
    courses: number;
    schedules: number;
    pendingAssignments: number;
    completedWork: number;
  };
  loading: {
    courses: boolean;
    schedules: boolean;
    pendingAssignments: boolean;
    completedWork: boolean;
  };
}

export function OverviewStatsCards({ counts, loading }: OverviewStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {DASHBOARD_KPI_META.map((item) => {
        const Icon = item.icon;
        const isLoading = loading[item.key];
        const value = counts[item.key];
        return (
          <Link
            key={item.label}
            href={item.href}
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:border-[#0A5C4C]/40 transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500">
                {item.label}
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#0A5C4C] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
            </div>
            {isLoading ? (
              <Skeleton className="h-8 w-14" />
            ) : (
              <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
                {value}
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );
}
