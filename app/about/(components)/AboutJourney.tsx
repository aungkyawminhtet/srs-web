"use client";

import React from "react";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";
import { ABOUT_JOURNEY_SECTION, ABOUT_JOURNEY_STEPS } from "@/constants/about";

export function AboutJourney() {
  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-sky-50/70 to-white dark:from-[#0e1a26] dark:to-[#0b141d] border-y border-sky-100/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <FadeInUp className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 block">
            {ABOUT_JOURNEY_SECTION.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
            {ABOUT_JOURNEY_SECTION.title}
          </h2>
        </FadeInUp>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ABOUT_JOURNEY_STEPS.map((item) => (
            <StaggerItem key={item.step}>
              <div className="h-full bg-white dark:bg-[#111f2c] rounded-3xl p-7 border border-sky-100 dark:border-slate-700/70 shadow-xs space-y-3">
                <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-xs font-black font-mono">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.text}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
