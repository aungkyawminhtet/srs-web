"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { AUTH_SHARED_COPY, REGISTER_COPY } from "@/constants/auth";

export function RegisterHeader() {
  return (
    <>
      {/* Back to Client Website Button */}
      <div className="absolute top-5 left-5 sm:top-7 sm:left-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-bold text-slate-700 hover:text-[#0A5C4C] shadow-2xs transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>{AUTH_SHARED_COPY.backToWebsiteLabel}</span>
        </Link>
      </div>

      {/* Top Brand Logo & Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-10 h-10 rounded-2xl bg-[#0A5C4C] text-white flex items-center justify-center font-black shadow-xs group-hover:scale-105 transition-transform">
            <GraduationCap className="w-5 h-5 text-emerald-300" />
          </div>
          <span className="text-2xl font-black text-[#0B1E2B] font-display tracking-tight">
            {AUTH_SHARED_COPY.brandName}
          </span>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          {REGISTER_COPY.title}
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
          {REGISTER_COPY.subtitle}
        </p>
      </div>
    </>
  );
}
