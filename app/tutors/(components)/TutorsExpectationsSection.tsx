"use client";

import React from "react";
import { TUTORS_EXPECTATIONS_SECTION } from "@/constants/tutors";

export function TutorsExpectationsSection() {
  return (
    <section className="py-14 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
          {TUTORS_EXPECTATIONS_SECTION.eyebrow}
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E2B] tracking-tight mb-8 font-display">
          {TUTORS_EXPECTATIONS_SECTION.title}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TUTORS_EXPECTATIONS_SECTION.cards.map((card) => (
            <div
              key={card.title}
              className="bg-[#FBFBFA] rounded-2xl p-6 border border-slate-200/80"
            >
              <h3 className="text-base font-bold text-slate-900 mb-2">
                {card.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
