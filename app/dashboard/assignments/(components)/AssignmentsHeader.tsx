"use client";

import React from "react";
import { ASSIGNMENTS_PAGE_HEADER } from "@/constants/dashboard/assignments";

export function AssignmentsHeader() {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {ASSIGNMENTS_PAGE_HEADER.title}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {ASSIGNMENTS_PAGE_HEADER.subtitle}
        </p>
      </div>
    </div>
  );
}
