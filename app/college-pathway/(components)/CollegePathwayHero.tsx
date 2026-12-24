import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Compass, ArrowRight } from "lucide-react";
import { COLLEGE_PATHWAY_HERO } from "@/constants/college-pathway";

export function CollegePathwayHero() {
  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 bg-gradient-to-b from-[#EAF5F2]/50 via-white to-[#FBFBFA] border-b border-slate-200/60 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF5F2] text-[#0A5C4C] text-xs font-bold tracking-wide border border-[#CCE8E0]">
              <Compass className="w-4 h-4 text-[#0A5C4C]" />
              <span>{COLLEGE_PATHWAY_HERO.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight font-display leading-[1.15]">
              {COLLEGE_PATHWAY_HERO.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-sans">
              {COLLEGE_PATHWAY_HERO.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={COLLEGE_PATHWAY_HERO.primaryCta.href}
                className="px-6 py-3.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-sm font-bold rounded-2xl shadow-sm hover:shadow transition-all inline-flex items-center gap-2"
              >
                <span>{COLLEGE_PATHWAY_HERO.primaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={COLLEGE_PATHWAY_HERO.secondaryCta.href}
                className="px-5 py-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold rounded-2xl transition-all"
              >
                <span>{COLLEGE_PATHWAY_HERO.secondaryCta.label}</span>
              </Link>
            </div>

            {/* Key Benefits List */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 text-xs">
              {COLLEGE_PATHWAY_HERO.benefits.map((benefit) => (
                <div key={benefit.title}>
                  <span className="font-bold text-[#0B1E2B] block text-sm">
                    {benefit.title}
                  </span>
                  <span className="text-slate-500">{benefit.subtitle}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Hero Image Card */}
          <div className="lg:col-span-5">
            <div className="relative w-full aspect-[4/3] sm:aspect-square rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-slate-100">
              <Image
                src={COLLEGE_PATHWAY_HERO.heroImage.src}
                alt={COLLEGE_PATHWAY_HERO.heroImage.alt}
                fill
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E2B]/80 via-transparent to-transparent flex items-end p-6 text-white">
                <div className="space-y-1">
                  <span className="text-xs uppercase font-bold tracking-wider text-emerald-300">
                    {COLLEGE_PATHWAY_HERO.heroImage.overlayEyebrow}
                  </span>
                  <h2 className="text-lg font-bold font-display">
                    {COLLEGE_PATHWAY_HERO.heroImage.overlayTitle}
                  </h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
