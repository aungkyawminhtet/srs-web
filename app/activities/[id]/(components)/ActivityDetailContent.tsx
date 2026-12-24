"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeInUp } from "@/components/shared/MotionPrimitives";
import type { PlatformPostItem } from "@/lib/api/types";
import { ACTIVITIES_SECTION_LABELS } from "@/constants/activities";

interface ActivityDetailContentProps {
  post: PlatformPostItem;
}

export function ActivityDetailContent({ post }: ActivityDetailContentProps) {
  const labels = ACTIVITIES_SECTION_LABELS.detail;

  return (
    <div className="space-y-8">
      {post.imageUrl && (
        <FadeInUp className="rounded-3xl overflow-hidden border border-sky-100 dark:border-slate-700/80 shadow-lg bg-slate-100 dark:bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full max-h-[460px] object-cover"
          />
        </FadeInUp>
      )}

      <FadeInUp
        delay={0.08}
        className="bg-white/95 dark:bg-[#111f2c] backdrop-blur-md rounded-3xl border border-sky-100/90 dark:border-slate-700/70 p-6 sm:p-8 lg:p-10 shadow-sm space-y-6"
      >
        {post.content ? (
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block font-mono">
              {labels.detailsHeading}
            </span>
            <div className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {post.content}
            </div>
          </div>
        ) : post.summary ? (
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block font-mono">
              {labels.overviewHeading}
            </span>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              {post.summary}
            </p>
          </div>
        ) : null}
      </FadeInUp>

      {/* Consultation Callout */}
      <FadeInUp
        delay={0.12}
        className="rounded-3xl bg-gradient-to-r from-[#0C2D48] via-[#0369A1] to-[#0284C7] text-white p-7 sm:p-9 shadow-xl shadow-sky-600/15 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-200 block">
            {labels.consultationCallout.eyebrow}
          </span>
          <h3 className="text-xl sm:text-2xl font-black font-display">
            {labels.consultationCallout.title}
          </h3>
          <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
            {labels.consultationCallout.description}
          </p>
        </div>

        <Link
          href={labels.consultationCallout.ctaHref}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-sky-700 hover:bg-sky-50 text-xs sm:text-sm font-bold shadow-md transition-all shrink-0 group"
        >
          <span>{labels.consultationCallout.ctaLabel}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </FadeInUp>
    </div>
  );
}
