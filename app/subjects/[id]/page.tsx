"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useSubjectDetailQuery,
  useProgramsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import { SUBJECT_DETAIL_LABELS } from "@/constants/subjects";
import { SubjectDetailHero } from "./(components)/SubjectDetailHero";
import { SubjectProgramsSection } from "./(components)/SubjectProgramsSection";
import { SubjectTutorsSection } from "./(components)/SubjectTutorsSection";

function extractId(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && "_id" in val && val._id) {
    return String(val._id);
  }
  return "";
}

export default function SubjectDetailPage() {
  const params = useParams();
  const id = (params?.id as string) || "";

  const { data: subject, isLoading } = useSubjectDetailQuery(id);
  const { data: allPrograms, isLoading: isProgramsLoading } = useProgramsQuery();
  const { data: allTutors } = useTutorsQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <Skeleton className="h-6 w-40" />
            <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-4">
              <Skeleton className="h-12 w-1/2" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-2/3" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20 px-4">
          <div className="bg-white rounded-3xl p-10 border border-slate-200/80 shadow-2xs text-center max-w-md space-y-4">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h1 className="text-2xl font-black text-[#0B1E2B] font-display">
              {SUBJECT_DETAIL_LABELS.notFoundTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {SUBJECT_DETAIL_LABELS.notFoundDescription}
            </p>
            <Link
              href={SUBJECT_DETAIL_LABELS.subjectsHref}
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold px-5 py-2.5 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{SUBJECT_DETAIL_LABELS.backButtonLabel}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const subjectTitle =
    subject.name || subject.title || SUBJECT_DETAIL_LABELS.defaultSubjectTitle;
  const subKey = subjectTitle.toLowerCase();
  const codeKey = (subject.code || "").toLowerCase();

  const explicitProgramIds = new Set(
    [
      ...(subject.programIds || []).map(extractId),
      extractId(subject.programId),
    ].filter(Boolean),
  );

  // Live programs connected to this subject (relational IDs + legacy name match)
  const subjectPrograms = (allPrograms ?? []).filter((p) => {
    if (explicitProgramIds.has(p._id)) return true;
    if (extractId(p.subjectId) === subject._id) return true;
    if ((p.subjectIds || []).some((sid) => extractId(sid) === subject._id)) {
      return true;
    }

    const pSub = (p.subject || p.curriculum || "").toLowerCase();
    return Boolean(
      pSub &&
        (pSub === subKey ||
          pSub.includes(subKey) ||
          subKey.includes(pSub) ||
          (codeKey && pSub === codeKey)),
    );
  });

  const subjectProgramIds = new Set(subjectPrograms.map((p) => p._id));
  const programInstructorIds = new Set(
    subjectPrograms.flatMap((p) =>
      [extractId(p.tutorId), ...(p.instructorIds || []).map(extractId)].filter(
        Boolean,
      ),
    ),
  );

  // Live instructors connected to this subject or its programs
  const specializedTutors = (allTutors ?? []).filter((t) => {
    if ((t.subjectIds || []).some((sid) => extractId(sid) === subject._id)) {
      return true;
    }
    if (
      (t.programIds || []).some((pid) => subjectProgramIds.has(extractId(pid)))
    ) {
      return true;
    }
    if (programInstructorIds.has(t._id)) return true;

    const specs = t.specialization || (t.subject ? [t.subject] : []);
    return specs.some((s) => {
      const sl = s.toLowerCase();
      return (
        sl.includes(subKey) ||
        subKey.includes(sl) ||
        (codeKey && sl === codeKey)
      );
    });
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="bg-[#FBFBFA] border-b border-slate-200/80 pt-6 pb-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Link
                href={SUBJECT_DETAIL_LABELS.subjectsHref}
                className="hover:text-[#0A5C4C] transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{SUBJECT_DETAIL_LABELS.backToSubjects}</span>
              </Link>
              <span>/</span>
              <span className="text-slate-800 font-bold">{subjectTitle}</span>
            </nav>
          </div>
        </div>

        <SubjectDetailHero
          subject={subject}
          subjectTitle={subjectTitle}
          programsCount={subjectPrograms.length}
        />

        <SubjectProgramsSection
          subjectTitle={subjectTitle}
          programs={subjectPrograms}
          isLoading={isProgramsLoading}
        />

        <SubjectTutorsSection
          subjectTitle={subjectTitle}
          tutors={specializedTutors}
        />
      </main>

      <Footer />
    </div>
  );
}
