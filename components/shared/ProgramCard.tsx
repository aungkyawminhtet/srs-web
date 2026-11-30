import React from "react";
import Link from "next/link";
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
  if (s.includes("math") || s.includes("algebra") || s.includes("calculus")) return Calculator;
  if (s.includes("bio") || s.includes("science") || s.includes("chem")) return FlaskConical;
  if (s.includes("code") || s.includes("computer") || s.includes("database") || s.includes("tech"))
    return Code2;
  if (s.includes("writ") || s.includes("english")) return PenTool;
  if (s.includes("test") || s.includes("prep") || s.includes("sat")) return Target;
  return BookOpen;
};

const getFallbackCoverTheme = (subjectText: string) => {
  const s = subjectText.toLowerCase();
  if (s.includes("code") || s.includes("computer") || s.includes("database") || s.includes("tech")) {
    return {
      bg: "from-emerald-950 via-teal-900 to-slate-900",
      orb: "bg-teal-400/20",
      iconWrap: "bg-teal-400/15 text-teal-200 border-teal-300/25",
    };
  }
  if (s.includes("math") || s.includes("algebra") || s.includes("calculus")) {
    return {
      bg: "from-[#0A3A32] via-[#0D5345] to-[#0B2430]",
      orb: "bg-emerald-400/20",
      iconWrap: "bg-emerald-400/15 text-emerald-200 border-emerald-300/25",
    };
  }
  if (s.includes("bio") || s.includes("science") || s.includes("chem")) {
    return {
      bg: "from-cyan-950 via-[#0E4A4B] to-slate-900",
      orb: "bg-cyan-400/20",
      iconWrap: "bg-cyan-400/15 text-cyan-200 border-cyan-300/25",
    };
  }
  if (s.includes("writ") || s.includes("english") || s.includes("human")) {
    return {
      bg: "from-slate-900 via-[#1E3A4C] to-[#122634]",
      orb: "bg-amber-400/15",
      iconWrap: "bg-amber-400/15 text-amber-200 border-amber-300/25",
    };
  }
  return {
    bg: "from-[#0B2B2B] via-[#0E473D] to-[#0F2230]",
    orb: "bg-emerald-400/15",
    iconWrap: "bg-emerald-400/15 text-emerald-200 border-emerald-300/25",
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

export function ProgramCard({ program }: { program: UnifiedProgramDisplay | any }) {
  const subjectLabel =
    program.categoryTag || program.subject || program.curriculum || "Academic";
  const IconComponent =
    (program.iconName && iconMap[program.iconName]) ||
    inferIconFromSubject(`${subjectLabel} ${program.title || ""}`);

  const programHrefId = program.slug || program._id || program.id;
  const gradesLabel =
    program.grades || program.gradeLevel || program.level || "All Levels";
  const formattedGrades =
    gradesLabel.toLowerCase().startsWith("grade") || gradesLabel === "All Levels"
      ? gradesLabel
      : `Grades ${gradesLabel}`;
  const formatLabel = program.format || "One-to-one";
  const priceDisplay =
    program.priceText ||
    program.priceFrom ||
    (program.tuitionFee ? `$${program.tuitionFee}/month` : undefined);

  const coverTheme = getFallbackCoverTheme(`${subjectLabel} ${program.title || ""}`);

  return (
    <div className="bg-white dark:bg-[#111f2c] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-700/70 shadow-xs hover:shadow-md hover:border-[#0A5C4C]/40 dark:hover:border-emerald-500/40 transition-all duration-200 flex flex-col justify-between group h-full">
      {/* Consistent 16:9 Visual Cover for BOTH image & non-image cards */}
      <Link
        href={`/programs/${programHrefId}`}
        className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-100 dark:border-slate-800/80 block shrink-0"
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
            {/* Subtle dot pattern + soft radial accent */}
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

        {/* Top-Right Grade Pill (consistent across all cards) */}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/65 backdrop-blur-md text-white text-[11px] font-semibold tracking-wide border border-white/15">
          {formattedGrades}
        </span>

        {/* Bottom-Left Subject Icon + Badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-slate-950/65 backdrop-blur-md text-emerald-300 border border-white/15 flex items-center justify-center">
            <IconComponent className="w-3.5 h-3.5" />
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-950/65 backdrop-blur-md text-slate-100 text-[11px] font-semibold border border-white/15 truncate max-w-[180px]">
            {subjectLabel}
          </span>
        </div>
      </Link>

      {/* Consistent Body Section */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-2 group-hover:text-[#0A5C4C] dark:group-hover:text-emerald-300 transition-colors leading-snug line-clamp-2">
            <Link href={`/programs/${programHrefId}`}>{program.title}</Link>
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-2">
            {program.description ||
              "Personalized academic mentoring tailored to your learner's pace and goals."}
          </p>

          <div className="text-xs font-medium text-slate-400 dark:text-slate-400">
            {subjectLabel} • {formatLabel}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <Link
            href={`/programs/${programHrefId}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-[#0A5C4C] dark:text-emerald-400 hover:text-[#08483b] dark:hover:text-emerald-300 transition-colors group/link"
          >
            <span>Explore program</span>
            <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
          </Link>
          {priceDisplay && (
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {priceDisplay}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
export default ProgramCard;
