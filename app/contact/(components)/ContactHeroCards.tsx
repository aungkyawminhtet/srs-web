"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  Globe2,
  User,
  type LucideIcon,
} from "lucide-react";
import {
  CONTACT_ACTION_CARDS,
  CONTACT_HERO,
  type ContactActionIconName,
} from "@/constants/contact";

const ACTION_ICON_MAP: Record<ContactActionIconName, LucideIcon> = {
  Award,
  User,
  Globe2,
};

export function ContactHeroCards() {
  return (
    <>
      <div className="max-w-3xl mb-12">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
          {CONTACT_HERO.eyebrow}
        </span>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0B1E2B] tracking-tight font-display mb-3">
          {CONTACT_HERO.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
          {CONTACT_HERO.description}
        </p>
      </div>

      {/* 3 Top Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {CONTACT_ACTION_CARDS.map((card) => {
          const Icon = ACTION_ICON_MAP[card.iconName];
          return (
            <div
              key={card.title}
              className="bg-white rounded-3xl p-7 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2 font-display">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans mb-4">
                  {card.description}
                </p>
              </div>
              <div>
                {card.isAnchor ? (
                  <a
                    href={card.href}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0A5C4C] hover:underline"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowDown className="w-4 h-4" />
                  </a>
                ) : (
                  <Link
                    href={card.href}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0A5C4C] hover:underline cursor-pointer"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
