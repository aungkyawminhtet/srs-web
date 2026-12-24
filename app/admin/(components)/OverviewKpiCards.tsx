"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { canAccessAdminPath } from "@/lib/permissions";
import {
  OVERVIEW_KPI_CONFIGS,
  type OverviewKpiKey,
} from "@/constants/admin/overview";

export interface OverviewKpiValue {
  value: number;
  loading: boolean;
}

interface OverviewKpiCardsProps {
  activeRole: string;
  canReadStudents: boolean;
  metrics: Record<OverviewKpiKey, OverviewKpiValue>;
}

export function OverviewKpiCards({
  activeRole,
  canReadStudents,
  metrics,
}: OverviewKpiCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {OVERVIEW_KPI_CONFIGS.map((config) => {
        const Icon = config.icon;
        const metric = metrics[config.key];
        const allowed = canAccessAdminPath(activeRole, config.href);
        const targetHref = allowed ? config.href : "/admin";

        return (
          <Link
            key={config.label}
            href={targetHref}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-[#0A5C4C]/40 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {config.label}
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
            </div>
            {metric.loading &&
            (config.key !== "students" || canReadStudents) ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <div className="flex items-end justify-between">
                <span className="text-3xl font-black text-[#0B1E2B] font-display">
                  {metric.value}
                </span>
                {allowed && (
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#0A5C4C] transition-colors" />
                )}
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );
}
