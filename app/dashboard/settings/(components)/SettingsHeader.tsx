"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { STUDENT_SETTINGS_COPY } from "@/constants/dashboard/settings";

interface SettingsHeaderProps {
  savedNotice: boolean;
  onSave: () => void;
}

export function SettingsHeader({ savedNotice, onSave }: SettingsHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {STUDENT_SETTINGS_COPY.title}
        </h1>
        <button
          type="button"
          onClick={onSave}
          className="px-5 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
        >
          {STUDENT_SETTINGS_COPY.saveButtonLabel}
        </button>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{STUDENT_SETTINGS_COPY.savedMessage}</span>
        </div>
      )}
    </>
  );
}
