"use client";

import React from "react";
import { FadeInUp } from "@/components/shared/MotionPrimitives";
import { ACTIVITIES_HERO, ACTIVITIES_NAV_PILLS } from "@/constants/activities";

export function ActivitiesHeader() {
  return (
    <FadeInUp className="max-w-3xl space-y-4">
      <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-sky-100/80 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-400/25 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
        {ACTIVITIES_HERO.badge}
      </span>
      <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight font-display">
        {ACTIVITIES_HERO.titlePrefix}{" "}
        <span className="bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
          {ACTIVITIES_HERO.titleHighlight}
        </span>
      </h1>
      <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
        {ACTIVITIES_HERO.description}
      </p>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {ACTIVITIES_NAV_PILLS.map((pill) => (
          <a
            key={pill.href}
            href={pill.href}
            className="text-xs font-bold px-4 py-1.5 rounded-full bg-white/90 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-600 transition-colors shadow-2xs"
          >
            {pill.label}
          </a>
        ))}
      </div>
    </FadeInUp>
  );
}
