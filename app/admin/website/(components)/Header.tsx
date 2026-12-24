"use client";

import React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";

export function WebsiteHeader() {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
        Website content
      </h1>
      <Link
        href="/"
        target="_blank"
        className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all inline-flex items-center gap-1.5"
      >
        <Eye className="w-3.5 h-3.5 text-[#0A5C4C]" />
        <span>Preview Site</span>
      </Link>
    </div>
  );
}
