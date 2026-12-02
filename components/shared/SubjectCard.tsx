"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calculator,
  FlaskConical,
  BookOpen,
  Code2,
  Target,
  GraduationCap,
  Dna,
  Award,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Calculator,
  FlaskConical,
  BookOpen,
  Code2,
  Target,
  GraduationCap,
  Dna,
  Award,
  Sparkles: Award,
};

export interface UnifiedSubjectDisplay {
  id?: string;
  _id?: string;
  code?: string;
  title?: string;
  name?: string;
  tagline?: string;
  description?: string;
  bullets?: string[];
  iconName?: string;
  icon?: string;
  color?: string;
}

export function SubjectCard({
  subject,
}: {
  subject: UnifiedSubjectDisplay | any;
}) {
  const IconComponent =
    iconMap[subject.iconName || subject.icon || ""] || BookOpen;

  const subjectId =
    subject.id || (subject.code ? subject.code.toLowerCase() : subject._id);
  const displayTitle = subject.title || subject.name || "Academic Subject";
  const displayTagline =
    subject.tagline ||
    subject.description ||
    "Comprehensive subject pathway tailored to student pace.";
  const bullets =
    subject.bullets && subject.bullets.length > 0
      ? subject.bullets
      : [
          "School-aligned conceptual foundations",
          "One-to-one mentoring & weekly checkpoints",
          "Dedicated exam & coursework preparation",
        ];

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
      className="bg-white dark:bg-[#111f2c] rounded-3xl p-7 sm:p-8 border border-sky-100/90 dark:border-slate-700/70 shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300/80 transition-[border-color,box-shadow] duration-200 flex flex-col justify-between group h-full transform-gpu"
    >
      <div>
        <div className="flex items-center gap-3.5 mb-3">
          <div
            className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/70 dark:border-sky-400/20 text-sky-600 dark:text-sky-300 flex items-center justify-center shadow-2xs"
            style={subject.color ? { color: subject.color } : undefined}
          >
            <IconComponent className="w-5 h-5" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white font-display group-hover:text-sky-600 transition-colors">
            <Link href={`/subjects/${subjectId}`}>{displayTitle}</Link>
          </h3>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-6 font-medium line-clamp-2">
          {displayTagline}
        </p>

        <ul className="space-y-2.5 mb-6 text-sm text-slate-700 dark:text-slate-300">
          {bullets.slice(0, 3).map((bullet: string, idx: number) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4 border-t border-sky-100/80 dark:border-slate-800">
        <Link
          href={`/subjects/${subjectId}`}
          className="inline-flex items-center gap-1 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 transition-colors group/btn"
        >
          <span>Explore subject</span>
          <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}

export default SubjectCard;
