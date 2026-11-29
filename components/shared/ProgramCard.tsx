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
  if (s.includes("code") || s.includes("computer") || s.includes("tech")) return Code2;
  if (s.includes("writ") || s.includes("english")) return PenTool;
  if (s.includes("test") || s.includes("prep") || s.includes("sat")) return Target;
  return BookOpen;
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
    inferIconFromSubject(subjectLabel);

  const programHrefId = program.slug || program._id || program.id;
  const gradesLabel =
    program.grades || program.gradeLevel || program.level || "All Levels";
  const formatLabel = program.format || "One-to-one";
  const priceDisplay =
    program.priceText ||
    program.priceFrom ||
    (program.tuitionFee ? `$${program.tuitionFee}/month` : undefined);

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
      {program.thumbnail && (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={program.thumbnail}
            alt={program.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}

      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center group-hover:scale-105 transition-transform">
              <IconComponent className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-500 tracking-wide">
              {gradesLabel.toLowerCase().startsWith("grade") || gradesLabel === "All Levels"
                ? gradesLabel
                : `Grades ${gradesLabel}`}
            </span>
          </div>

          <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-[#0A5C4C] transition-colors leading-snug">
            <Link href={`/programs/${programHrefId}`}>{program.title}</Link>
          </h3>

          <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3">
            {program.description || "Personalized academic mentoring tailored to your learner's pace and goals."}
          </p>

          <div className="text-xs font-medium text-slate-400">
            {subjectLabel} • {formatLabel}
          </div>
        </div>

        <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-2">
          <Link
            href={`/programs/${programHrefId}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-[#0A5C4C] hover:text-[#08483b] transition-colors group/link"
          >
            <span>Explore program</span>
            <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
          </Link>
          {priceDisplay && (
            <span className="text-xs font-bold text-slate-500">{priceDisplay}</span>
          )}
        </div>
      </div>
    </div>
  );
}
export default ProgramCard;
