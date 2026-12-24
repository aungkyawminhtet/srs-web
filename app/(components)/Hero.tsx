"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Sparkles,
  User,
  Video,
  type LucideIcon,
} from "lucide-react";
import {
  HERO_CONTENT,
  HERO_FEATURE_ITEMS,
  HERO_SLIDES,
  type HeroFeatureIconName,
} from "@/constants/home";

const FEATURE_ICON_MAP: Record<HeroFeatureIconName, LucideIcon> = {
  User,
  Video,
  BarChart3,
};

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = HERO_SLIDES.length;
  const slide = HERO_SLIDES[activeIndex];

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(handleNext, 6500);
    return () => clearInterval(timer);
  }, [isPaused, handleNext]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden bg-[#F8FBFF] dark:bg-[#071120]"
    >
      {/* Main Full-Bleed Hero Stage (No Outer Box) */}
      <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] flex flex-col justify-between">
        {/* Right-Aligned Seamless Feathered Photo Carousel (Only Image Changes) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[68%] overflow-hidden"
        >
          <AnimatePresence mode="sync" initial={false}>
            <motion.img
              key={slide.id}
              src={slide.image}
              alt={slide.imageAlt}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover object-center sm:object-right"
            />
          </AnimatePresence>

          {/* Soft 4-Side Vignette Masks so Photo Melts Seamlessly into Canvas */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F8FBFF] via-[#F8FBFF]/92 via-[34%] to-transparent dark:from-[#071120] dark:via-[#071120]/88 dark:via-[30%] dark:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F8FBFF] via-[#F8FBFF]/35 via-[18%] to-transparent dark:from-[#071120] dark:via-[#071120]/45 dark:via-[18%] dark:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F8FBFF]/75 via-transparent via-[22%] to-transparent dark:from-[#071120]/80 dark:via-transparent dark:via-[22%] dark:to-transparent" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-l from-[#F8FBFF]/80 via-transparent via-[14%] to-transparent dark:from-[#071120]/90 dark:via-transparent dark:via-[14%] dark:to-transparent" />
        </div>

        {/* Fixed Foreground Text Content */}
        <div className="relative z-10 flex-1 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-14 sm:pt-20 pb-10">
            <div className="max-w-xl space-y-6">
              {/* Top Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-sky-100/85 dark:bg-[#0f223d]/90 border border-sky-200 dark:border-sky-400/25 text-sky-700 dark:text-sky-300 text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase font-mono backdrop-blur-xs">
                <Sparkles className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400 shrink-0" />
                <span>{HERO_CONTENT.badge}</span>
              </div>

              {/* Display Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black tracking-tight leading-[1.06] font-display">
                <span className="text-slate-900 dark:text-white block">
                  {HERO_CONTENT.titleLine1}
                </span>
                <span className="text-sky-600 dark:text-[#7AC7FB] block">
                  {HERO_CONTENT.titleLine2}
                </span>
              </h1>

              {/* Lead Description */}
              <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-[440px]">
                {HERO_CONTENT.description}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href={HERO_CONTENT.primaryCta.href}
                  className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] text-white text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-xl shadow-lg shadow-blue-600/25 transition-all group"
                >
                  <span>{HERO_CONTENT.primaryCta.label}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href={HERO_CONTENT.secondaryCta.href}
                  className="inline-flex items-center justify-center gap-2 bg-white/80 dark:bg-[#0d1b30]/75 hover:bg-white dark:hover:bg-white/10 border border-slate-300 dark:border-slate-500/35 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-xl backdrop-blur-xs transition-all"
                >
                  <span>{HERO_CONTENT.secondaryCta.label}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Seamless Slide Counter + Indicators + Prev/Next Arrows */}
        <div className="relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 tracking-wider">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-1.5">
                {HERO_SLIDES.map((s, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-[3px] rounded-full transition-all duration-300 cursor-pointer ${
                        active
                          ? "w-7 bg-sky-500 dark:bg-sky-400"
                          : "w-3 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-slate-400/30 bg-white/75 dark:bg-[#0b182c]/70 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-slate-400/30 bg-white/75 dark:bg-[#0b182c]/70 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Borderless Bottom 3-Column Feature Strip (No Outer Box) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 items-center">
          {HERO_FEATURE_ITEMS.map((item, idx) => {
            const Icon = FEATURE_ICON_MAP[item.iconName];
            return (
              <div
                key={item.title}
                className={`relative flex items-center gap-3.5 ${
                  idx === 0
                    ? "md:pr-8"
                    : idx === HERO_FEATURE_ITEMS.length - 1
                      ? "md:pl-8"
                      : "md:px-8"
                }`}
              >
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 h-7 w-px bg-slate-200 dark:bg-slate-700/60"
                  />
                )}
                <div className="w-10 h-10 rounded-xl bg-sky-100/80 dark:bg-[#11223a] border border-sky-200/80 dark:border-sky-400/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.subtitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
