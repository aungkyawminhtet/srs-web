"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { ProgramCard } from "@/components/shared/ProgramCard";
import { CompactMentorCard } from "@/components/shared/CompactMentorCard";
import {
  CourseOutlineAccordion,
  CourseModuleItem,
} from "@/components/programs/CourseOutlineAccordion";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useProgramQuery,
  useProgramsQuery,
  useSubjectsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  GraduationCap,
  ShieldCheck,
  Award,
  Users,
  Calculator,
  TrendingUp,
  FlaskConical,
  Code2,
  PenTool,
  Shapes,
  Target,
  AlertCircle,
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

export default function ProgramDetailPage() {
  const params = useParams();
  const id = (params?.id as string) || "";

  const { data: program, isLoading } = useProgramQuery(id);
  const { data: allPrograms } = useProgramsQuery();
  const { data: allSubjects } = useSubjectsQuery();
  const { data: allTutors } = useTutorsQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-slate-200/90 space-y-4">
                <Skeleton className="h-8 w-40 rounded-full" />
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-5/6" />
                <Skeleton className="h-12 w-56 rounded-full mt-4" />
              </div>
              <div className="bg-white rounded-3xl p-8 border border-slate-200/90 space-y-3">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-16 w-full rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
              </div>
            </div>
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl p-7 border border-slate-200/90 space-y-4">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20 px-4">
          <div className="bg-white rounded-3xl p-10 border border-slate-200/80 shadow-2xs text-center max-w-md space-y-4">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h1 className="text-2xl font-black text-[#0B1E2B] font-display">
              Program Not Found
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              This program may have been removed or is not currently published.
            </p>
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold px-5 py-2.5 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to all programs</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const extractId = (val: any): string => {
    if (!val) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object" && val._id) return String(val._id);
    return "";
  };

  const progSubjectId = extractId(program.subjectId);
  const progSubjectIds = new Set(
    [progSubjectId, ...(program.subjectIds || []).map(extractId)].filter(
      Boolean,
    ),
  );

  const connectedSubject = (allSubjects ?? []).find((s) => {
    if (progSubjectIds.has(s._id)) return true;
    if ((s.programIds || []).some((pid) => extractId(pid) === program._id))
      return true;
    if (extractId(s.programId) === program._id) return true;
    const sName = (s.name || s.title || "").toLowerCase();
    return Boolean(
      sName &&
      sName === (program.subject || program.curriculum || "").toLowerCase(),
    );
  });

  const subjectLabel =
    connectedSubject?.name ||
    connectedSubject?.title ||
    program.subject ||
    program.curriculum ||
    "Academic";
  const subjectHref = connectedSubject
    ? `/subjects/${(connectedSubject.code || connectedSubject._id).toLowerCase()}`
    : null;

  const gradesLabel = program.gradeLevel || program.level || "All Levels";
  const formatLabel = program.format || "One-to-one";
  const durationLabel = program.duration || "60 min";
  const scheduleLabel =
    program.scheduleOptions || "Flexible weekday & weekend slots";
  const priceDisplay =
    program.priceText ||
    (program.tuitionFee
      ? `$${program.tuitionFee}/month`
      : program.price
        ? `$${program.price}/month`
        : "$240/month");

  const IconComponent =
    (program.iconName && iconMap[program.iconName]) || BookOpen;

  const learningOutcomes =
    program.features && program.features.length > 0
      ? program.features
      : [
          `Build strong conceptual mastery in ${subjectLabel}`,
          "Personalized pacing aligned to current schoolwork",
          "Interactive problem-solving with live mentor feedback",
          "Regular progress checkpoints shared with families",
        ];

  const curriculumModules: CourseModuleItem[] =
    program.syllabus && program.syllabus.length > 0
      ? program.syllabus.map((mod, idx) => ({
          title: mod.title || `Module ${idx + 1}`,
          description:
            mod.description ||
            mod.desc ||
            `Core concepts and guided practice for ${mod.title || `Unit ${idx + 1}`}.`,
          topics:
            mod.topics && mod.topics.length > 0
              ? mod.topics
              : [
                  mod.description || mod.desc || "Guided concept walkthrough",
                  "Interactive practice & feedback",
                ],
        }))
      : [
          {
            title: "Diagnostic & Core Foundations",
            description: `Assess current strengths in ${subjectLabel} and establish clear learning milestones.`,
            topics: [
              "Baseline skill check & goal setting",
              "Core concept review & confidence building",
            ],
          },
          {
            title: "Guided Practice & Application",
            description:
              "Work through progressively challenging problems with real-time mentor feedback.",
            topics: [
              "Step-by-step problem solving strategies",
              "School coursework & assignment alignment",
            ],
          },
          {
            title: "Mastery & Independent Fluency",
            description:
              "Synthesize concepts and prepare confidently for quizzes, projects, and exams.",
            topics: [
              "Independent application & review",
              "Milestone assessment & next-step roadmap",
            ],
          },
        ];

  const subjLower = subjectLabel.toLowerCase();
  const explicitInstructorIds = new Set(
    [
      extractId(program.tutorId),
      ...(program.instructorIds || []).map(extractId),
    ].filter(Boolean),
  );

  const directProgramTutors = (allTutors ?? []).filter((t) => {
    if (explicitInstructorIds.has(t._id)) return true;
    if ((t.programIds || []).some((pid) => extractId(pid) === program._id))
      return true;
    return false;
  });

  const fallbackSubjectTutors = (allTutors ?? []).filter((t) => {
    if (directProgramTutors.some((dt) => dt._id === t._id)) return false;
    if (
      connectedSubject &&
      (t.subjectIds || []).some(
        (sid) => extractId(sid) === connectedSubject._id,
      )
    ) {
      return true;
    }
    if (
      program.tutorName &&
      t.name.toLowerCase() === program.tutorName.toLowerCase()
    ) {
      return true;
    }
    const specs = t.specialization || (t.subject ? [t.subject] : []);
    return specs.some(
      (s) =>
        s.toLowerCase().includes(subjLower) ||
        subjLower.includes(s.toLowerCase()),
    );
  });

  const matchedTutors =
    directProgramTutors.length > 0
      ? directProgramTutors
      : fallbackSubjectTutors;

  const relatedPrograms = (allPrograms ?? [])
    .filter((p) => {
      if (p._id === program._id) return false;
      if (connectedSubject && extractId(p.subjectId) === connectedSubject._id) {
        return true;
      }
      return (p.subject || p.curriculum || "").toLowerCase() === subjLower;
    })
    .slice(0, 3);

  const programSlugOrId = program.slug || program._id;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb Navigation */}
        <div className="bg-[#FBFBFA] border-b border-slate-200/80 pt-6 pb-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Link
                href="/programs"
                className="hover:text-[#0A5C4C] transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All programs</span>
              </Link>
              <span>/</span>
              {subjectHref ? (
                <Link
                  href={subjectHref}
                  className="text-slate-600 hover:text-[#0A5C4C] transition-colors font-semibold"
                >
                  {subjectLabel}
                </Link>
              ) : (
                <span className="text-slate-600">{subjectLabel}</span>
              )}
              <span>/</span>
              <span className="text-slate-800 font-bold truncate">
                {program.title}
              </span>
            </nav>
          </div>
        </div>

        {/* Main Content & Sticky Sidebar Layout */}
        <section className="py-8 md:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Column */}
              <div className="lg:col-span-8 space-y-10">
                <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-2xs">
                  {program.thumbnail && (
                    <div className="w-full h-56 sm:h-72 bg-slate-100 border-b border-slate-100 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={program.thumbnail}
                        alt={program.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shadow-xs">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      {subjectHref ? (
                        <Link
                          href={subjectHref}
                          className="px-3 py-1 rounded-full bg-[#EAF5F2] hover:bg-[#d8ede7] text-[#0A5C4C] text-xs font-bold font-mono tracking-wide uppercase transition-colors inline-flex items-center gap-1"
                        >
                          <span>{subjectLabel}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-[#EAF5F2] text-[#0A5C4C] text-xs font-bold font-mono tracking-wide uppercase">
                          {subjectLabel}
                        </span>
                      )}
                      <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                        {gradesLabel.toLowerCase().startsWith("grade") ||
                        gradesLabel === "All Levels"
                          ? gradesLabel
                          : `Grades ${gradesLabel}`}
                      </span>
                    </div>

                    <div>
                      <h1 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] tracking-tight leading-tight font-display mb-2">
                        {program.title}
                      </h1>
                      {program.headline &&
                        program.headline !== program.description && (
                          <p className="text-base sm:text-lg font-medium text-[#0A5C4C] leading-snug">
                            {program.headline}
                          </p>
                        )}
                    </div>

                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {program.overview ||
                        program.description ||
                        "Personalized live academic mentoring designed around your learner's pace and goals."}
                    </p>

                    {/* Key Skills Checklist */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-100">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                        What students will master:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {learningOutcomes.map((outcome, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                            <span>{outcome}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-slate-100">
                      <div className="flex flex-col sm:flex-row items-center gap-3">
                        <Link
                          href={`/dashboard/enrollment?program=${programSlugOrId}`}
                          className="inline-flex items-center justify-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white font-bold text-sm sm:text-base py-3.5 px-6 rounded-full shadow-xs hover:shadow transition-all group w-full sm:w-auto"
                        >
                          <span>Enroll in program</span>
                          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </Link>

                        <Link
                          href={`/consultation?program=${programSlugOrId}`}
                          className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#EAF5F2] text-[#0A5C4C] border-2 border-[#0A5C4C] font-bold text-sm sm:text-base py-3.5 px-6 rounded-full transition-all text-center w-full sm:w-auto"
                        >
                          <span>Book a free consultation</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Curriculum Breakdown */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs">
                  <div className="mb-6">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1 font-mono">
                      Course outline &amp; milestones
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display mb-1.5">
                      Curriculum breakdown
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Explore what each unit covers. Pacing adjusts to your
                      child&apos;s progress and school coursework.
                    </p>
                  </div>

                  <CourseOutlineAccordion modules={curriculumModules} />
                </div>

                {/* Matched Tutors from Database */}
                {matchedTutors.length > 0 && (
                  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1 font-mono">
                          Instruction &amp; guidance
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
                          Course mentors
                        </h2>
                      </div>
                      <Link
                        href="/tutors"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0A5C4C] hover:text-[#08483b] group"
                      >
                        <span>All tutors</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {matchedTutors.slice(0, 4).map((tutor) => (
                        <CompactMentorCard
                          key={tutor._id}
                          tutor={tutor}
                          highlightSubject={subjectLabel}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Sticky Summary */}
              <div className="lg:col-span-4 sticky top-24">
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-md space-y-6">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono block mb-1">
                      COURSE TUITION &amp; DETAILS
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900 font-display">
                      Course summary
                    </h3>
                  </div>

                  <div className="space-y-4 divide-y divide-slate-100">
                    <div className="flex items-start gap-3 pt-1">
                      <div className="w-9 h-9 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shrink-0 mt-0.5">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                          Course Price
                        </div>
                        <div className="text-lg sm:text-xl font-black text-[#0A5C4C]">
                          {priceDisplay}
                        </div>
                        <div className="text-xs text-slate-500">
                          Flexible per-session or monthly packages
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                          Duration
                        </div>
                        <div className="text-sm sm:text-base font-bold text-slate-900">
                          {durationLabel}
                        </div>
                        <div className="text-xs text-slate-500">
                          {program.lessonsCount || 8} lessons per package
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                          Time &amp; Schedule
                        </div>
                        <div className="text-sm sm:text-base font-bold text-slate-900">
                          {scheduleLabel}
                        </div>
                        <div className="text-xs text-slate-500">
                          Reschedule anytime with 24h notice
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 pt-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 font-medium uppercase font-mono">
                          Format
                        </div>
                        <div className="text-sm sm:text-base font-bold text-slate-900">
                          {formatLabel}
                        </div>
                        <div className="text-xs text-slate-500">
                          Live interactive online classroom
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <ShieldCheck className="w-4 h-4 text-[#0A5C4C] shrink-0" />
                      <span>100% Tutor Match Guarantee</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <Award className="w-4 h-4 text-[#0A5C4C] shrink-0" />
                      <span>School homework &amp; quiz aligned</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Programs from Database */}
        {relatedPrograms.length > 0 && (
          <section className="py-12 bg-white border-t border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-1 font-mono">
                    Other pathways
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
                    Related programs
                  </h2>
                </div>
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0A5C4C] hover:text-[#08483b] group"
                >
                  <span>View directory</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPrograms.map((p) => (
                  <ProgramCard key={p._id} program={p} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
