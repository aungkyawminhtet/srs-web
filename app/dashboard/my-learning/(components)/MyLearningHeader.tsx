"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MY_LEARNING_HEADER } from "@/constants/dashboard/my-learning";

export function MyLearningHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {MY_LEARNING_HEADER.title}
      </h1>

      <Link
        href={MY_LEARNING_HEADER.ctaHref}
        className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>{MY_LEARNING_HEADER.ctaLabel}</span>
      </Link>
    </div>
  );
}
