"use client";

import React from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { STUDENT_HELP_CONFIG } from "@/constants/dashboard/help";

export function HelpHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {STUDENT_HELP_CONFIG.title}
      </h1>

      <Link
        href={STUDENT_HELP_CONFIG.chatSupportHref}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0A5C4C] hover:bg-slate-50"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span>{STUDENT_HELP_CONFIG.chatSupportLabel}</span>
      </Link>
    </div>
  );
}
