"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { BILLING_PAGE_HEADER } from "@/constants/dashboard/billing";

export function BillingHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {BILLING_PAGE_HEADER.title}
      </h1>

      <Link
        href={BILLING_PAGE_HEADER.ctaHref}
        className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>{BILLING_PAGE_HEADER.ctaLabel}</span>
      </Link>
    </div>
  );
}
