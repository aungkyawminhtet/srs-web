"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";
import type { PlatformPostItem } from "@/lib/api/types";
import { ACTIVITIES_SECTION_LABELS } from "@/constants/activities";

interface RelatedActivitiesSectionProps {
  posts: PlatformPostItem[];
}

export function RelatedActivitiesSection({
  posts,
}: RelatedActivitiesSectionProps) {
  if (posts.length === 0) return null;

  const labels = ACTIVITIES_SECTION_LABELS.detail;

  return (
    <section className="pt-10 border-t border-sky-100 dark:border-slate-800 space-y-6">
      <FadeInUp className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block mb-1">
            {labels.relatedEyebrow}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
            {labels.relatedTitle}
          </h2>
        </div>

        <Link
          href={labels.backHref}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 group"
        >
          <span>{labels.relatedCtaLabel}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </FadeInUp>

      <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.map((item) => {
          const detailId =
            (item as PlatformPostItem & { slug?: string }).slug || item._id;
          return (
            <StaggerItem key={item._id}>
              <Link
                href={`/activities/${detailId}`}
                className="h-full bg-white dark:bg-[#111f2c] rounded-3xl border border-sky-100/90 dark:border-slate-700/70 p-6 shadow-sm hover:shadow-lg hover:border-sky-300 transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-100 dark:border-sky-800">
                      {item.metricBadge || item.category}
                    </span>
                    {item.eventDate && (
                      <span className="text-slate-400">{item.eventDate}</span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-600 transition-colors font-display">
                    {item.title}
                  </h3>
                  {item.summary && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400">
                  {item.type === "achievement"
                    ? ACTIVITIES_SECTION_LABELS.achievements.cardCta
                    : ACTIVITIES_SECTION_LABELS.activities.cardCta}{" "}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </section>
  );
}
