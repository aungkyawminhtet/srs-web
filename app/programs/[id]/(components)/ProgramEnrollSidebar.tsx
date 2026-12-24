"use client";

import React from "react";
import {
  Award,
  Calendar,
  Clock,
  DollarSign,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PROGRAM_DETAIL_LABELS } from "@/constants/programs";

interface ProgramEnrollSidebarProps {
  priceDisplay: string;
  durationLabel: string;
  lessonsCount?: number;
  scheduleLabel: string;
  formatLabel: string;
}

export function ProgramEnrollSidebar({
  priceDisplay,
  durationLabel,
  lessonsCount,
  scheduleLabel,
  formatLabel,
}: ProgramEnrollSidebarProps) {
  return (
    <div className="lg:col-span-4 sticky top-24">
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-md space-y-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono block mb-1">
            {PROGRAM_DETAIL_LABELS.sidebarEyebrow}
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 font-display">
            {PROGRAM_DETAIL_LABELS.sidebarTitle}
          </h3>
        </div>

        <div className="space-y-4 divide-y divide-slate-100">
          <div className="flex items-start gap-3 pt-1">
            <div className="w-9 h-9 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shrink-0 mt-0.5">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                {PROGRAM_DETAIL_LABELS.priceLabel}
              </div>
              <div className="text-lg sm:text-xl font-black text-[#0A5C4C]">
                {priceDisplay}
              </div>
              <div className="text-xs text-slate-500">
                {PROGRAM_DETAIL_LABELS.priceNote}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                {PROGRAM_DETAIL_LABELS.durationLabel}
              </div>
              <div className="text-sm sm:text-base font-bold text-slate-900">
                {durationLabel}
              </div>
              {lessonsCount ? (
                <div className="text-xs text-slate-500">
                  {lessonsCount} lessons per package
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-3 pt-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                {PROGRAM_DETAIL_LABELS.scheduleLabel}
              </div>
              <div className="text-sm sm:text-base font-bold text-slate-900">
                {scheduleLabel}
              </div>
              <div className="text-xs text-slate-500">
                {PROGRAM_DETAIL_LABELS.scheduleNote}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 pt-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                {PROGRAM_DETAIL_LABELS.formatLabel}
              </div>
              <div className="text-sm sm:text-base font-bold text-slate-900">
                {formatLabel}
              </div>
              <div className="text-xs text-slate-500">
                {PROGRAM_DETAIL_LABELS.formatNote}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <ShieldCheck className="w-4 h-4 text-[#0A5C4C] shrink-0" />
            <span>{PROGRAM_DETAIL_LABELS.guarantees[0]}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <Award className="w-4 h-4 text-[#0A5C4C] shrink-0" />
            <span>{PROGRAM_DETAIL_LABELS.guarantees[1]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
