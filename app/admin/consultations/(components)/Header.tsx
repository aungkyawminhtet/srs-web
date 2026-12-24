"use client";

import React from "react";
import { CONSULTATION_LABELS } from "@/constants/admin/consultations";

export function ConsultationsHeader() {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {CONSULTATION_LABELS.pageTitle}
      </h1>
    </div>
  );
}
