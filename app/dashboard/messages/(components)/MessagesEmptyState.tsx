"use client";

import React from "react";
import Link from "next/link";
import { GraduationCap, MessageSquare } from "lucide-react";
import { STUDENT_MESSAGES_CONFIG } from "@/constants/dashboard/messages";

export function MessagesEmptyState() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-10 sm:p-14 text-center max-w-xl mx-auto space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center mx-auto">
        <MessageSquare className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-black text-[#0B1E2B] font-display">
        {STUDENT_MESSAGES_CONFIG.emptyTitle}
      </h2>
      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
        {STUDENT_MESSAGES_CONFIG.emptyDescription}
      </p>
      <Link
        href={STUDENT_MESSAGES_CONFIG.emptyCtaHref}
        className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-colors"
      >
        <GraduationCap className="w-4 h-4" />
        <span>{STUDENT_MESSAGES_CONFIG.emptyCtaLabel}</span>
      </Link>
    </div>
  );
}
