"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Minus, ArrowRight } from "lucide-react";
import { FadeInUp } from "@/components/shared/MotionPrimitives";
import { HOME_FAQS, HOME_FAQ_SECTION } from "@/constants/home";

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pt-12 border-t border-slate-200/70 dark:border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Open Editorial Intro */}
          <FadeInUp className="lg:col-span-5 flex flex-col items-start lg:sticky lg:top-28 space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400 block font-mono">
              {HOME_FAQ_SECTION.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight font-display">
              {HOME_FAQ_SECTION.title}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {HOME_FAQ_SECTION.description}
            </p>

            <div className="pt-3 space-y-1.5">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {HOME_FAQ_SECTION.helpCard.title}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {HOME_FAQ_SECTION.helpCard.subtitle}
              </p>
              <Link
                href={HOME_FAQ_SECTION.helpCard.ctaHref}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 pt-1 group"
              >
                <span>{HOME_FAQ_SECTION.helpCard.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </FadeInUp>

          {/* Right Column: Clean Hairline Editorial Accordion (No Boxed Cards) */}
          <div className="lg:col-span-7 divide-y divide-slate-200/80 dark:divide-slate-800/90">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={faq.q} className="py-5 first:pt-0">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full text-left flex items-start justify-between gap-6 cursor-pointer group"
                  >
                    <span
                      className={`font-bold text-base sm:text-lg transition-colors font-display ${
                        isOpen
                          ? "text-sky-600 dark:text-sky-400"
                          : "text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-300"
                      }`}
                    >
                      {faq.q}
                    </span>
                    <span
                      className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "bg-sky-500/15 text-sky-600 dark:text-sky-300"
                          : "text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pt-3 pr-10 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
