"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Trophy, Sparkles } from "lucide-react";
import { FadeInUp } from "@/components/shared/MotionPrimitives";
import type { PlatformPostItem } from "@/lib/api/types";
import { ACTIVITIES_SECTION_LABELS } from "@/constants/activities";

interface ActivityDetailHeaderProps {
  post: PlatformPostItem;
}

export function ActivityDetailHeader({ post }: ActivityDetailHeaderProps) {
  const labels = ACTIVITIES_SECTION_LABELS.detail;
  const isAchievement = post.type === "achievement";
  const typeLabel =
    post.type === "achievement"
      ? labels.typeLabels.achievement
      : post.type === "resource"
        ? labels.typeLabels.resource
        : labels.typeLabels.activity;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
        <Link
          href={labels.backHref}
          className="inline-flex items-center gap-1.5 hover:text-sky-600 dark:hover:text-sky-400 transition-colors font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{labels.backLabel}</span>
        </Link>
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200 font-bold truncate">
          {post.title}
        </span>
      </nav>

      <FadeInUp className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold border ${
              isAchievement
                ? "bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800"
                : "bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800"
            }`}
          >
            {isAchievement ? (
              <Trophy className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{typeLabel}</span>
          </span>

          {post.category && (
            <span className="px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
              {post.category}
            </span>
          )}

          {post.metricBadge && (
            <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold">
              {post.metricBadge}
            </span>
          )}

          {post.eventDate && (
            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
              <Calendar className="w-3.5 h-3.5 text-sky-500" />
              <span>{post.eventDate}</span>
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight font-display">
          {post.title}
        </h1>

        {post.summary && (
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {post.summary}
          </p>
        )}
      </FadeInUp>
    </div>
  );
}
