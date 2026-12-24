"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { usePlatformPostsQuery } from "@/hooks/api";
import { HOME_RESOURCES_SECTION } from "@/constants/home";

export function ResourcesSection() {
  const { data: resources } = usePlatformPostsQuery({
    type: "resource",
    published: true,
  });

  const articles = (resources ?? []).slice(0, 3);
  if (articles.length === 0) return null;

  return (
    <section
      id="resources"
      className="py-16 md:py-24 bg-white border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2">
              {HOME_RESOURCES_SECTION.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] tracking-tight font-display">
              {HOME_RESOURCES_SECTION.title}
            </h2>
          </div>

          <Link
            href={HOME_RESOURCES_SECTION.ctaHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A5C4C] hover:text-[#08483b] group transition-colors"
          >
            <span>{HOME_RESOURCES_SECTION.ctaLabel}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((item) => (
            <Link
              key={item._id}
              href={HOME_RESOURCES_SECTION.ctaHref}
              className="bg-[#FBFBFA] rounded-2xl p-6 border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-[#0A5C4C]/40 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF5F2] text-[#0A5C4C]">
                    {item.category}
                  </span>
                  {item.metricBadge && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {item.metricBadge}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0A5C4C] transition-colors leading-snug font-display">
                  {item.title}
                </h3>

                {item.summary && (
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-[#0A5C4C]">
                <span>{HOME_RESOURCES_SECTION.readCtaLabel}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
