"use client";

import React from "react";
import { CONSULTATION_HERO } from "@/constants/consultation";

export function ConsultationHero() {
  return (
    <div className="max-w-3xl mb-8">
      <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
        {CONSULTATION_HERO.eyebrow}
      </span>
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight font-display mb-3">
        {CONSULTATION_HERO.title}
      </h1>
      <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
        {CONSULTATION_HERO.description}
      </p>
    </div>
  );
}
