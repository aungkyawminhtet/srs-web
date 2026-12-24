"use client";

import React from "react";
import { Download } from "lucide-react";

interface ActivityHeaderProps {
  canExport: boolean;
  onExport: () => void;
}

export function ActivityHeader({ canExport, onExport }: ActivityHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
        Activity history
      </h1>
      <button
        type="button"
        onClick={onExport}
        disabled={!canExport}
        className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
      >
        <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
        <span>Export Log</span>
      </button>
    </div>
  );
}
