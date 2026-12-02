"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, MessageCircleQuestion, ArrowRight } from "lucide-react";
import { FadeInUp } from "@/components/shared/MotionPrimitives";

const FAQS = [
  {
    q: "How do you match my child with a tutor?",
    a: "We match based on academic goals, learning pace, schedule availability, and curriculum needs so your learner gets a mentor who clicks from day one.",
  },
  {
    q: "What grades and subjects do you support?",
    a: "We support Grades 1 through 12 across Mathematics, Sciences, English & Writing, Computer Science, and standardized exam preparation.",
  },
  {
    q: "What does a student need for an online lesson?",
    a: "A laptop, desktop, or tablet with a microphone and stable internet connection. All assignments, schedules, and class links live right inside the student dashboard.",
  },
  {
    q: "Can we choose one-to-one or small-group classes?",
    a: "Yes — choose 1:1 personalized mentoring for focused progress, or join a 3–5 student cohort for collaborative learning.",
  },
  {
    q: "How do enrollment and tuition payments work?",
    a: "Browse any program, submit your enrollment with local or bank transfer slip (KBZPay, CB Pay, AYA Pay, Wave Pay, or Bank Transfer), and unlock instant access once verified.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-16 md:py-24 bg-gradient-to-b from-sky-50/50 to-white dark:from-[#0e1a26] dark:to-[#0b141d] border-t border-sky-100/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column */}
          <FadeInUp className="lg:col-span-5 flex flex-col items-start lg:sticky lg:top-28">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block mb-2">
              Common Questions
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-4 font-display">
              Let&apos;s make the first step easier.
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Everything you need to know about tutor matching, live lessons, and enrollment.
            </p>

            <div className="bg-white dark:bg-[#111f2c] p-6 rounded-3xl border border-sky-100 dark:border-slate-700/70 shadow-sm w-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-300 flex items-center justify-center">
                  <MessageCircleQuestion className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    Still have a question?
                  </h4>
                  <p className="text-xs text-slate-500">
                    Connect directly with our academic team.
                  </p>
                </div>
              </div>
              <Link
                href="/activities#contact"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 mt-1 group"
              >
                <span>View contact details</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </FadeInUp>

          {/* Right Column: Butter-Smooth CSS Grid Accordion */}
          <div className="lg:col-span-7 space-y-3.5">
            {FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={faq.q}
                  className={`bg-white dark:bg-[#111f2c] rounded-2xl border transition-[border-color,box-shadow] duration-200 ${
                    isOpen
                      ? "border-sky-300 dark:border-sky-500/40 shadow-md shadow-sky-500/5"
                      : "border-sky-100/90 dark:border-slate-700/70 hover:border-sky-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-base text-slate-900 dark:text-white">
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        isOpen
                          ? "bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-300"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ease-out ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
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
                      <div className="px-5 pb-5 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-sky-50 dark:border-slate-800">
                        {faq.a}
                      </div>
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
