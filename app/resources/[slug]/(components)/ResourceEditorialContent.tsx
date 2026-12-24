import React from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  RESOURCE_DETAIL_LABELS,
  type ResourceArticle,
} from "@/constants/resources";

interface ResourceEditorialContentProps {
  article: ResourceArticle;
}

export function ResourceEditorialContent({
  article,
}: ResourceEditorialContentProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* Left Sticky Sidebar */}
      <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
        {/* In This Guide Outline */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            {RESOURCE_DETAIL_LABELS.outlineHeading}
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600 font-sans">
            {article.content?.sections.map((sec) => (
              <li
                key={sec.number}
                className="hover:text-[#0A5C4C] transition-colors"
              >
                <a
                  href={`#section-${sec.number}`}
                  className="flex items-start gap-2"
                >
                  <span className="font-bold text-[#0A5C4C]">
                    {sec.number}.
                  </span>
                  <span>{sec.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Keep It Simple Card */}
        <div className="bg-[#FEF6E9] rounded-2xl p-6 border border-[#F8E2C1] shadow-2xs space-y-2">
          <h4 className="text-sm font-bold text-slate-900 font-display">
            {RESOURCE_DETAIL_LABELS.keepItSimpleTitle}
          </h4>
          <p className="text-xs text-slate-600 font-sans leading-relaxed">
            {RESOURCE_DETAIL_LABELS.keepItSimpleDescription}
          </p>
          <div className="pt-2">
            <a
              href="#five-minute-plan"
              className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
            >
              <span>{RESOURCE_DETAIL_LABELS.keepItSimpleCtaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </aside>

      {/* Main Article Body */}
      <article className="lg:col-span-8 space-y-8 font-sans text-slate-800 leading-relaxed text-base sm:text-lg">
        {/* Intro Text */}
        {article.content?.intro && (
          <p className="text-lg sm:text-xl font-medium text-slate-900 leading-relaxed">
            {article.content.intro}
          </p>
        )}

        {article.content?.subIntro && (
          <p className="text-slate-600">{article.content.subIntro}</p>
        )}

        {/* Numbered Sections */}
        <div className="space-y-8 pt-4 border-t border-slate-200/60">
          {article.content?.sections.map((sec) => (
            <section
              id={`section-${sec.number}`}
              key={sec.number}
              className="space-y-3 scroll-mt-28"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B1E2B] font-display">
                {sec.number}. {sec.title}
              </h2>
              <div className="text-slate-700 text-sm sm:text-base leading-relaxed space-y-3 whitespace-pre-line">
                {sec.body}
              </div>
            </section>
          ))}
        </div>

        {/* Five-Minute Family Plan Callout */}
        {article.content?.fiveMinutePlan && (
          <div
            id="five-minute-plan"
            className="bg-[#EAF5F2] rounded-3xl p-8 border border-[#CCE8E0] my-8 shadow-xs scroll-mt-28"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1">
              {RESOURCE_DETAIL_LABELS.familyCompassEyebrow}
            </span>
            <h3 className="text-2xl font-black text-[#0B1E2B] mb-4 font-display">
              {article.content.fiveMinutePlan.title}
            </h3>
            <ul className="space-y-2.5">
              {article.content.fiveMinutePlan.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#0A5C4C] shrink-0 mt-0.5" />
                  <span className="text-sm sm:text-base text-slate-800 font-medium font-sans">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* When Extra Support is Needed */}
        {article.content?.whenExtraSupport && (
          <div className="pt-6 border-t border-slate-200/80 space-y-3">
            <h3 className="text-xl font-bold text-[#0B1E2B] font-display">
              {RESOURCE_DETAIL_LABELS.extraSupportTitle}
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-sans">
              {article.content.whenExtraSupport}
            </p>
            <p className="text-xs text-slate-500 italic font-sans pt-2">
              {RESOURCE_DETAIL_LABELS.extraSupportReassurance}
            </p>
          </div>
        )}

        {/* Author Bio Box */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs mt-8">
          <h4 className="text-base font-bold text-slate-900 font-display mb-1">
            {RESOURCE_DETAIL_LABELS.authorBoxTitle}
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 font-sans">
            {RESOURCE_DETAIL_LABELS.authorBoxDescription}
          </p>
        </div>
      </article>
    </div>
  );
}
