"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Target,
  Users,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";
import {
  ABOUT_PILLARS,
  ABOUT_PILLARS_SECTION,
  type AboutPillarIconName,
} from "@/constants/about";

const PILLAR_ICON_MAP: Record<AboutPillarIconName, LucideIcon> = {
  Target,
  Users,
  ShieldCheck,
};

export function AboutPillars() {
  return (
    <section className="py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <FadeInUp className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 block">
            {ABOUT_PILLARS_SECTION.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
            {ABOUT_PILLARS_SECTION.title}
          </h2>
        </FadeInUp>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ABOUT_PILLARS.map((pillar) => {
            const Icon = PILLAR_ICON_MAP[pillar.iconName];
            return (
              <StaggerItem key={pillar.title}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 32,
                    mass: 0.6,
                  }}
                  className="h-full bg-white dark:bg-[#111f2c] rounded-3xl p-7 border border-sky-100/90 dark:border-slate-700/70 shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300/80 transition-[border-color,box-shadow] duration-200 space-y-4 transform-gpu"
                >
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/70 dark:border-sky-400/20 text-sky-600 dark:text-sky-300 flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
