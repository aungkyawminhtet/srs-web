"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calculator,
  TrendingUp,
  FlaskConical,
  BookOpen,
  Code2,
  PenTool,
  Shapes,
  Target,
  GraduationCap,
  ArrowUpRight,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Calculator,
  TrendingUp,
  FlaskConical,
  BookOpen,
  Code2,
  PenTool,
  Shapes,
  Target,
  GraduationCap,
};

const inferIconFromSubject = (subjectText: string): React.ElementType => {
  const s = subjectText.toLowerCase();
  if (s.includes("math") || s.includes("algebra") || s.includes("calculus"))
    return Calculator;
  if (s.includes("bio") || s.includes("science") || s.includes("chem"))
    return FlaskConical;
  if (
    s.includes("code") ||
    s.includes("computer") ||
    s.includes("database") ||
    s.includes("tech")
  )
    return Code2;
  if (s.includes("writ") || s.includes("english")) return PenTool;
  if (s.includes("test") || s.includes("prep") || s.includes("sat"))
    return Target;
  return BookOpen;
};

const getFallbackCoverTheme = (subjectText: string) => {
  const s = subjectText.toLowerCase();
  if (
    s.includes("code") ||
    s.includes("computer") ||
    s.includes("database") ||
    s.includes("tech")
  ) {
    return {
      bg: "from-sky-950 via-blue-900 to-slate-900",
      orb: "bg-sky-400/25",
      iconWrap: "bg-sky-400/15 text-sky-200 border-sky-300/30",
    };
  }
  if (s.includes("math") || s.includes("algebra") || s.includes("calculus")) {
    return {
      bg: "from-[#0C2D48] via-[#0E4D7B] to-[#0B1E33]",
      orb: "bg-sky-400/25",
      iconWrap: "bg-sky-400/15 text-sky-200 border-sky-300/30",
    };
  }
  if (s.includes("bio") || s.includes("science") || s.includes("chem")) {
    return {
      bg: "from-cyan-950 via-sky-900 to-slate-900",
      orb: "bg-cyan-400/25",
      iconWrap: "bg-cyan-400/15 text-cyan-200 border-cyan-300/30",
    };
  }
  if (s.includes("writ") || s.includes("english") || s.includes("human")) {
    return {
      bg: "from-indigo-950 via-blue-900 to-slate-900",
      orb: "bg-indigo-400/20",
      iconWrap: "bg-indigo-400/15 text-indigo-200 border-indigo-300/30",
    };
  }
  return {
    bg: "from-[#0C2A44] via-[#0369A1] to-[#0F172A]",
    orb: "bg-sky-300/25",
    iconWrap: "bg-sky-400/15 text-sky-200 border-sky-300/30",
  };
};

export interface UnifiedProgramDisplay {
  id?: string;
  _id?: string;
  slug?: string;
  title: string;
  description?: string;
  subject?: string;
  curriculum?: string;
  categoryTag?: string;
  grades?: string;
  gradeLevel?: string;
  level?: string;
  format?: string;
  thumbnail?: string;
  iconName?: string;
  priceText?: string;
  tuitionFee?: number;
}

export function ProgramCard({
  program,
}: {
  program: UnifiedProgramDisplay | any;
}) {
  const subjectLabel =
    program.categoryTag || program.subject || program.curriculum || "Academic";
  const IconComponent =
    (program.iconName && iconMap[program.iconName]) ||
    inferIconFromSubject(`${subjectLabel} ${program.title || ""}`);

  const programHrefId = program.slug || program._id || program.id;
  const gradesLabel =
    program.grades || program.gradeLevel || program.level || "All Levels";
  const formattedGrades =
    gradesLabel.toLowerCase().startsWith("grade") ||
    gradesLabel === "All Levels"
      ? gradesLabel
      : `Grades ${gradesLabel}`;
  const formatLabel = program.format || "One-to-one";
  const priceDisplay =
    program.priceText ||
    program.priceFrom ||
    (program.tuitionFee ? `$${program.tuitionFee}/month` : undefined);

  const coverTheme = getFallbackCoverTheme(
    `${subjectLabel} ${program.title || ""}`
  );

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
      className="bg-white dark:bg-[#111f2c] rounded-3xl overflow-hidden border border-sky-100/90 dark:border-slate-700/70 shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300/80 dark:hover:border-sky-500/40 transition-[border-color,box-shadow] duration-200 flex flex-col justify-between group h-full transform-gpu"
    >
      <Link
        href={`/programs/${programHrefId}`}
        className="relative aspect-[16/9] w-full overflow-hidden border-b border-sky-50 dark:border-slate-800/80 block shrink-0"
      >
        {program.thumbnail ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={program.thumbnail}
              alt={program.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />
          </>
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${coverTheme.bg} relative flex items-center justify-center overflow-hidden`}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />
            <div
              className={`absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl ${coverTheme.orb}`}
            />
            <div
              className={`relative z-10 w-14 h-14 rounded-2xl border backdrop-blur-xs flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 ${coverTheme.iconWrap}`}
            >
              <IconComponent className="w-7 h-7" />
            </div>
          </div>
        )}

        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/65 backdrop-blur-md text-white text-[11px] font-semibold tracking-wide border border-white/15">
          {formattedGrades}
        </span>

        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-slate-950/65 backdrop-blur-md text-sky-300 border border-white/15 flex items-center justify-center">
            <IconComponent className="w-3.5 h-3.5" />
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-950/65 backdrop-blur-md text-slate-100 text-[11px] font-semibold border border-white/15 truncate max-w-[180px]">
            {subjectLabel}
          </span>
        </div>
      </Link>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-2 group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors leading-snug line-clamp-2">
            <Link href={`/programs/${programHrefId}`}>{program.title}</Link>
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-2">
            {program.description ||
              "Personalized academic mentoring tailored to your learner's pace and goals."}
          </p>

          <div className="text-xs font-medium text-slate-400">
            {subjectLabel} • {formatLabel}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <Link
            href={`/programs/${programHrefId}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors group/link"
          >
            <span>Explore program</span>
            <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
          </Link>
          {priceDisplay && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300">
              {priceDisplay}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
export default ProgramCard;
