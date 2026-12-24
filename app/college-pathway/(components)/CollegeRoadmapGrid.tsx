import React from "react";
import { CheckCircle2 } from "lucide-react";
import {
  COLLEGE_PATHWAY_ROADMAP_SECTION,
  type CollegeRoadmapMilestone,
} from "@/constants/college-pathway";

interface CollegeRoadmapGridProps {
  roadmap: CollegeRoadmapMilestone[];
}

export function CollegeRoadmapGrid({ roadmap }: CollegeRoadmapGridProps) {
  return (
    <section className="py-16 md:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block">
            {COLLEGE_PATHWAY_ROADMAP_SECTION.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] font-display tracking-tight">
            {COLLEGE_PATHWAY_ROADMAP_SECTION.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-sans">
            {COLLEGE_PATHWAY_ROADMAP_SECTION.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roadmap.map((item, idx) => (
            <div
              key={`${item.grade}-${item.title}`}
              className="bg-[#FBFBFA] rounded-3xl p-6 border border-slate-200 hover:border-[#0A5C4C]/50 hover:shadow-sm transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#EAF5F2] text-[#0A5C4C]">
                    Grade {item.grade}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    Step 0{idx + 1}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#0B1E2B] font-display">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/80 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  {COLLEGE_PATHWAY_ROADMAP_SECTION.deliverablesLabel}
                </span>
                <ul className="space-y-1.5">
                  {item.deliverables?.map((d) => (
                    <li
                      key={d}
                      className="flex items-center gap-2 text-xs text-slate-700 font-medium"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0A5C4C] shrink-0" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
