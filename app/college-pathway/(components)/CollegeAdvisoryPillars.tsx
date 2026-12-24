import React from "react";
import { BookOpen, Target, Award, type LucideIcon } from "lucide-react";
import {
  COLLEGE_PATHWAY_ADVISORY_FEATURES,
  COLLEGE_PATHWAY_PILLARS_SECTION,
  type CollegePillarIconName,
} from "@/constants/college-pathway";

const PILLAR_ICON_MAP: Record<CollegePillarIconName, LucideIcon> = {
  BookOpen,
  Target,
  Award,
};

export function CollegeAdvisoryPillars() {
  return (
    <section className="py-16 md:py-24 bg-[#F8FAF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block">
            {COLLEGE_PATHWAY_PILLARS_SECTION.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] font-display tracking-tight">
            {COLLEGE_PATHWAY_PILLARS_SECTION.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-sans">
            {COLLEGE_PATHWAY_PILLARS_SECTION.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLLEGE_PATHWAY_ADVISORY_FEATURES.map((feature) => {
            const Icon = PILLAR_ICON_MAP[feature.iconName];
            return (
              <div
                key={feature.title}
                className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center font-bold">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0B1E2B] font-display">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
