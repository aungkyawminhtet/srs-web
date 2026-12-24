"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DASHBOARD_OVERVIEW_HEADER } from "@/constants/dashboard/overview";

export function WelcomeBanner() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {DASHBOARD_OVERVIEW_HEADER.title}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {DASHBOARD_OVERVIEW_HEADER.subtitle}
        </p>
      </div>

      <Link
        href={DASHBOARD_OVERVIEW_HEADER.ctaHref}
        className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>{DASHBOARD_OVERVIEW_HEADER.ctaLabel}</span>
      </Link>
    </div>
  );
}
