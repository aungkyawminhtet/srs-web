"use client";

import React from "react";
import { LIBRARY_PAGE_HEADER } from "@/constants/dashboard/library";

export function LibraryHeader() {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {LIBRARY_PAGE_HEADER.title}
      </h1>
    </div>
  );
}
