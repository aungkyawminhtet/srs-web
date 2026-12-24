"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ConsultationItem } from "@/lib/api/types";
import { CONSULTATION_CONFIRMATION_COPY } from "@/constants/consultation";

interface ConsultationConfirmationProps {
  record: ConsultationItem;
  selectedDateFormatted: string;
  fallbackTimezone: string;
  onBookAnother: () => void;
}

export function ConsultationConfirmation({
  record,
  selectedDateFormatted,
  fallbackTimezone,
  onBookAnother,
}: ConsultationConfirmationProps) {
  return (
    <div className="bg-[#EAF5F2] rounded-3xl p-8 sm:p-12 border border-[#CCE8E0] shadow-sm space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
          REQUEST #{record.requestCode} • RECEIVED
        </span>
        <span className="px-3 py-1 bg-white text-[#0A5C4C] font-bold text-xs rounded-full border border-[#CCE8E0] capitalize">
          Status: {record.status}
        </span>
      </div>

      <div>
        <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] font-display">
          {CONSULTATION_CONFIRMATION_COPY.title}
        </h2>
        <p className="text-lg font-bold text-[#0A5C4C] mt-2 font-display">
          {selectedDateFormatted} • {record.preferredTime} (
          {record.timezone || fallbackTimezone})
        </p>
      </div>

      <div className="bg-white/90 backdrop-blur-xs rounded-2xl p-6 border border-[#CCE8E0] text-sm text-slate-700 font-sans space-y-2">
        <p>
          Thank you,{" "}
          <span className="font-semibold text-slate-900">
            {record.fullName}
          </span>
          . Our admissions team has received your consultation request and will
          contact you at{" "}
          <span className="font-semibold text-slate-900">{record.email}</span>{" "}
          or{" "}
          <span className="font-semibold text-slate-900">{record.phone}</span>.
        </p>
        <p className="text-xs text-slate-500">
          Program:{" "}
          <span className="font-medium text-slate-800">
            {record.programTitle}
          </span>{" "}
          • Grade:{" "}
          <span className="font-medium text-slate-800">{record.grade}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button
          type="button"
          onClick={onBookAnother}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-sm font-bold px-6 py-3.5 rounded-full shadow-xs transition-all cursor-pointer"
        >
          <span>{CONSULTATION_CONFIRMATION_COPY.bookAnotherLabel}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>

        <Link
          href={CONSULTATION_CONFIRMATION_COPY.exploreProgramsHref}
          className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-semibold px-6 py-3.5 rounded-full transition-all"
        >
          <span>{CONSULTATION_CONFIRMATION_COPY.exploreProgramsLabel}</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
