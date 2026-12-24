import React from "react";
import {
  Smile,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { HOME_VALUE_PILLARS, type ValuePillarIconName } from "@/constants/home";

const PILLAR_ICON_MAP: Record<ValuePillarIconName, LucideIcon> = {
  Smile,
  Target,
  TrendingUp,
};

export function ValuePillars() {
  return (
    <section className="py-16 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {HOME_VALUE_PILLARS.map((pillar) => {
            const Icon = PILLAR_ICON_MAP[pillar.iconName];
            return (
              <div key={pillar.title} className="flex items-start gap-5">
                <div
                  className={`w-14 h-14 rounded-2xl ${pillar.iconBg} flex items-center justify-center shrink-0 shadow-xs`}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
