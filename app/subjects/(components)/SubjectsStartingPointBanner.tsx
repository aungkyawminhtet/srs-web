"use client";

import React from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { SUBJECTS_STARTING_POINT_BANNER } from "@/constants/subjects";

export function SubjectsStartingPointBanner() {
  return (
    <section className="py-12 bg-[#FEF6E9]/70 border-y border-[#F8E2C1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Photo */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-md border-4 border-white bg-slate-200">
              <Image
                src={SUBJECTS_STARTING_POINT_BANNER.image}
                alt={SUBJECTS_STARTING_POINT_BANNER.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-2 font-mono">
              {SUBJECTS_STARTING_POINT_BANNER.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
              {SUBJECTS_STARTING_POINT_BANNER.titleLine1} <br />
              {SUBJECTS_STARTING_POINT_BANNER.titleLine2}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
              {SUBJECTS_STARTING_POINT_BANNER.description}
            </p>

            <div className="space-y-3 mb-6 text-sm text-slate-800">
              {SUBJECTS_STARTING_POINT_BANNER.bullets.map((bullet, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#0A5C4C]" />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>

            <div className="text-xs text-slate-500 italic">
              {SUBJECTS_STARTING_POINT_BANNER.footerNote}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
