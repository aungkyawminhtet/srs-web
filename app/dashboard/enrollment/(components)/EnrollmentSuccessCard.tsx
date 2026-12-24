"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ENROLLMENT_PAGE_COPY } from "@/constants/dashboard/enrollment";

interface EnrollmentSuccessCardProps {
  invoiceNumber: string;
  programTitle?: string;
}

export function EnrollmentSuccessCard({
  invoiceNumber,
  programTitle,
}: EnrollmentSuccessCardProps) {
  return (
    <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-2xs text-center max-w-xl mx-auto space-y-4">
      <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#0A5C4C] flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-7 h-7" />
      </div>
      <h2 className="text-xl font-black text-[#0B1E2B] font-display">
        {ENROLLMENT_PAGE_COPY.successTitle}
      </h2>
      <p className="text-xs sm:text-sm text-slate-600">
        Invoice{" "}
        <strong className="font-mono text-[#0A5C4C]">{invoiceNumber}</strong>{" "}
        for <strong className="text-slate-900">{programTitle}</strong> has been
        saved and is awaiting admin verification.
      </p>
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link
          href={ENROLLMENT_PAGE_COPY.viewBillingHref}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0A5C4C] text-white text-xs font-bold"
        >
          <span>{ENROLLMENT_PAGE_COPY.viewBillingLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href={ENROLLMENT_PAGE_COPY.myLearningHref}
          className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          {ENROLLMENT_PAGE_COPY.myLearningLabel}
        </Link>
      </div>
    </div>
  );
}
