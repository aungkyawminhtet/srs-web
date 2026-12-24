"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import type { CourseModuleItem } from "@/components/programs/CourseOutlineAccordion";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useProgramQuery,
  useProgramsQuery,
  useSubjectsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import { PROGRAM_DETAIL_LABELS } from "@/constants/programs";
import { ProgramDetailHero } from "./(components)/ProgramDetailHero";
import { ProgramOverviewModules } from "./(components)/ProgramOverviewModules";
import { ProgramMentorsSection } from "./(components)/ProgramMentorsSection";
import { ProgramEnrollSidebar } from "./(components)/ProgramEnrollSidebar";
import { RelatedProgramsSection } from "./(components)/RelatedProgramsSection";

function extractId(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && "_id" in val && val._id) {
    return String(val._id);
  }
  return "";
}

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
              {PROGRAM_DETAIL_LABELS.notFoundTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {PROGRAM_DETAIL_LABELS.notFoundDescription}
            </p>
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold px-5 py-2.5 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{PROGRAM_DETAIL_LABELS.backButtonLabel}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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
    "";
  const subjectHref = connectedSubject
    ? `/subjects/${(connectedSubject.code || connectedSubject._id).toLowerCase()}`
    : null;

  const gradesLabel = program.gradeLevel || program.level || "";
  const formatLabel = program.format || "—";
  const durationLabel = program.duration || "—";
  const scheduleLabel = program.scheduleOptions || "—";
  const priceDisplay =
    program.priceText ||
    (program.tuitionFee
      ? `${program.tuitionFee.toLocaleString()} ${program.currency || program.priceCurrency || "MMK"}`
      : program.price
        ? `${program.price.toLocaleString()} ${program.currency || program.priceCurrency || "MMK"}`
        : "—");

  const learningOutcomes = program.features ?? [];

  const curriculumModules: CourseModuleItem[] = (program.syllabus ?? []).map(
    (mod, idx) => ({
      title: mod.title || `Module ${idx + 1}`,
      description: mod.description || mod.desc || "",
      topics: mod.topics ?? [],
    }),
  );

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
      if (
        connectedSubject &&
        extractId(p.subjectId) === connectedSubject._id
      ) {
        return true;
      }
      return (p.subject || p.curriculum || "").toLowerCase() === subjLower;
    })
    .slice(0, 3);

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
                <span>{PROGRAM_DETAIL_LABELS.backToPrograms}</span>
              </Link>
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
              <div className="lg:col-span-8 space-y-10">
                <ProgramDetailHero
                  program={program}
                  subjectLabel={subjectLabel}
                  subjectHref={subjectHref}
                  gradesLabel={gradesLabel}
                  learningOutcomes={learningOutcomes}
                />
                <ProgramOverviewModules modules={curriculumModules} />
                <ProgramMentorsSection
                  tutors={matchedTutors}
                  subjectLabel={subjectLabel}
                />
              </div>

              <ProgramEnrollSidebar
                priceDisplay={priceDisplay}
                durationLabel={durationLabel}
                lessonsCount={program.lessonsCount}
                scheduleLabel={scheduleLabel}
                formatLabel={formatLabel}
              />
            </div>
          </div>
        </section>

        <RelatedProgramsSection programs={relatedPrograms} />
      </main>

      <Footer />
    </div>
  );
}
