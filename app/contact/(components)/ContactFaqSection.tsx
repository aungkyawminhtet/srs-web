"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, KeyRound } from "lucide-react";
import {
  CONTACT_FAQS,
  CONTACT_FAQ_CATEGORIES,
  CONTACT_FAQ_SECTION,
  CONTACT_SIGNIN_HELP,
} from "@/constants/contact";

export function ContactFaqSection() {
  const [activeFaqCategory, setActiveFaqCategory] = useState("all");

  const filteredFaqs =
    activeFaqCategory === "all"
      ? CONTACT_FAQS
      : CONTACT_FAQS.filter(
          (f) => f.category === activeFaqCategory || f.category === "all",
        );

  return (
    <section
      id="faq"
      className="py-20 md:py-24 bg-white border-t border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
            {CONTACT_FAQ_SECTION.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] tracking-tight font-display">
            {CONTACT_FAQ_SECTION.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 font-sans">
            {CONTACT_FAQ_SECTION.description}
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {CONTACT_FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveFaqCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeFaqCategory === cat.id
                  ? "bg-[#0B1E2B] text-white shadow-xs"
                  : "bg-[#FBFBFA] text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordion Questions */}
        <div className="space-y-4">
          {filteredFaqs.map((faq, idx) => (
            <details
              key={faq.q}
              className="group bg-[#FBFBFA] rounded-2xl p-6 border border-slate-200 open:border-[#0A5C4C]/40 transition-all cursor-pointer"
              open={idx === 0}
            >
              <summary className="flex items-center justify-between font-bold text-slate-900 text-base sm:text-lg list-none group-hover:text-[#0A5C4C] font-display">
                <span>{faq.q}</span>
                <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform shrink-0 ml-4" />
              </summary>
              <p className="mt-4 text-xs sm:text-sm text-slate-600 leading-relaxed font-sans pt-3 border-t border-slate-100">
                {faq.a}
              </p>
            </details>
          ))}
        </div>

        {/* Need Help Signing In Box */}
        <div className="bg-[#FEF6E9] rounded-3xl p-6 sm:p-8 border border-[#F8E2C1] mt-10 space-y-2 font-sans">
          <div className="flex items-center gap-2 font-bold text-slate-900 font-display">
            <KeyRound className="w-5 h-5 text-amber-800" />
            <span>{CONTACT_SIGNIN_HELP.title}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {CONTACT_SIGNIN_HELP.description}
          </p>
          <div className="pt-2">
            <Link
              href={CONTACT_SIGNIN_HELP.ctaHref}
              className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
            >
              <span>{CONTACT_SIGNIN_HELP.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
