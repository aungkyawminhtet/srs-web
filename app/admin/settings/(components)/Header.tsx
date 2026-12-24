"use client";

import React from "react";
import { RotateCcw } from "lucide-react";

interface SettingsHeaderProps {
  onReset: () => void;
  onSave: () => void;
}

export function SettingsHeader({ onReset, onSave }: SettingsHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
        Settings
      </h1>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className="px-3.5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
        <button
          type="button"
          onClick={onSave}
          className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
