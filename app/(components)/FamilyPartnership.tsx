import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Heart } from "lucide-react";
import { HOME_FAMILY_PARTNERSHIP } from "@/constants/home";

export function FamilyPartnership() {
  return (
    <section className="py-16 md:py-24 bg-[#FBFBFA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#E8F4F0] border border-[#CDEAE2] rounded-3xl p-8 sm:p-12 lg:p-16 overflow-hidden relative shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Image: Parent & Child working together */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/3] sm:aspect-square w-full rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-slate-200">
                <Image
                  src={HOME_FAMILY_PARTNERSHIP.image}
                  alt={HOME_FAMILY_PARTNERSHIP.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="object-cover"
                />
              </div>

              {/* Floating micro card */}
              <div className="absolute -bottom-4 -right-4 bg-white rounded-2xl p-4 shadow-lg border border-slate-100 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#0B6B58] flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    {HOME_FAMILY_PARTNERSHIP.guaranteeTitle}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {HOME_FAMILY_PARTNERSHIP.guaranteeSubtitle}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Copy & Features */}
            <div className="lg:col-span-7 flex flex-col items-start">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-[#BCE1D6] text-[#0B6B58] text-xs font-bold tracking-wider uppercase mb-4">
                <Heart className="w-3.5 h-3.5 fill-[#0B6B58]" />
                <span>{HOME_FAMILY_PARTNERSHIP.badge}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
                {HOME_FAMILY_PARTNERSHIP.titleLine1} <br />
                <span className="text-[#0B6B58]">
                  {HOME_FAMILY_PARTNERSHIP.titleHighlight}
                </span>
              </h2>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed mb-6">
                {HOME_FAMILY_PARTNERSHIP.description}
              </p>

              {/* Feature Pills */}
              <div className="flex flex-wrap gap-2.5 mb-8">
                {HOME_FAMILY_PARTNERSHIP.featurePills.map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-800 text-xs sm:text-sm font-semibold shadow-xs"
                  >
                    <Check className="w-4 h-4 text-[#0B6B58]" />
                    {pill}
                  </span>
                ))}
              </div>

              {/* CTA button */}
              <Link
                href={HOME_FAMILY_PARTNERSHIP.ctaHref}
                className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-base font-bold px-7 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all group"
              >
                <span>{HOME_FAMILY_PARTNERSHIP.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
