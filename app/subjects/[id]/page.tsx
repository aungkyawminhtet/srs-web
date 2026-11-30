"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { ConsultationBanner } from "@/components/shared/ConsultationBanner";
import { ProgramCard } from "@/components/shared/ProgramCard";
import { CompactMentorCard } from "@/components/shared/CompactMentorCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useSubjectDetailQuery,
  useProgramsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Code2,
  Dna,
  FlaskConical,
  GraduationCap,
  Award,
  Target,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Calculator,
  FlaskConical,
  BookOpen,
  Code2,
  Target,
  GraduationCap,
  TrendingUp,
  Dna,
  Award,
  Sparkles: Award,
};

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
              Subject Not Found
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              This subject does not exist or has been removed from the catalog.
            </p>
            <Link
              href="/subjects"
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold px-5 py-2.5 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to all subjects</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const subjectTitle = subject.name || subject.title || "Academic Subject";
  const IconComponent =
    iconMap[subject.icon || subject.iconName || ""] || BookOpen;
  const subKey = subjectTitle.toLowerCase();
  const codeKey = (subject.code || "").toLowerCase();

  const extractId = (val: any): string => {
    if (!val) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object" && val._id) return String(val._id);
    return "";
  };

  const explicitProgramIds = new Set(
    [
      ...(subject.programIds || []).map(extractId),
      extractId(subject.programId),
    ].filter(Boolean)
  );

  // Live programs connected to this subject (relational IDs + legacy name match)
  const subjectPrograms = (allPrograms ?? []).filter((p) => {
    if (explicitProgramIds.has(p._id)) return true;
    if (extractId(p.subjectId) === subject._id) return true;
    if ((p.subjectIds || []).some((sid) => extractId(sid) === subject._id)) return true;

    const pSub = (p.subject || p.curriculum || "").toLowerCase();
    return Boolean(
      pSub &&
        (pSub === subKey ||
          pSub.includes(subKey) ||
          subKey.includes(pSub) ||
          (codeKey && pSub === codeKey))
    );
  });

  const subjectProgramIds = new Set(subjectPrograms.map((p) => p._id));
  const programInstructorIds = new Set(
    subjectPrograms.flatMap((p) =>
      [extractId(p.tutorId), ...(p.instructorIds || []).map(extractId)].filter(Boolean)
    )
  );

  // Live instructors connected to this subject or its programs
  const specializedTutors = (allTutors ?? []).filter((t) => {
    if ((t.subjectIds || []).some((sid) => extractId(sid) === subject._id)) return true;
    if ((t.programIds || []).some((pid) => subjectProgramIds.has(extractId(pid)))) {
      return true;
    }
    if (programInstructorIds.has(t._id)) return true;

    const specs = t.specialization || (t.subject ? [t.subject] : []);
    return specs.some((s) => {
      const sl = s.toLowerCase();
      return sl.includes(subKey) || subKey.includes(sl) || (codeKey && sl === codeKey);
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
                href="/subjects"
                className="hover:text-[#0A5C4C] transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All subjects</span>
              </Link>
              <span>/</span>
              <span className="text-slate-800 font-bold">{subjectTitle}</span>
            </nav>
          </div>
        </div>

        {/* Hero Section */}
        <section className="py-10 md:py-16 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shadow-xs"
                    style={subject.color ? { color: subject.color } : undefined}
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
                      {subject.category || "ACADEMIC SUBJECT"} · {subject.code}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {subject.gradeLevel || "Grades K–12"} • 1:1 and small group options
                    </span>
                  </div>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight font-display">
                  {subjectTitle}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
                  {subject.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <a
                    href="#programs"
                    className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-full shadow-xs hover:shadow transition-all group"
                  >
                    <span>View {subjectTitle} programs</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                  <Link
                    href="/consultation"
                    className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm sm:text-base px-6 py-3.5 rounded-full transition-all"
                  >
                    <span>Book a free consultation</span>
                  </Link>
                </div>
              </div>

              {/* Quick Highlight Box */}
              <div className="lg:col-span-4 bg-[#F2F8F6] rounded-3xl p-6 sm:p-7 border border-[#CCE8E0] shadow-xs space-y-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono block">
                  AT A GLANCE
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 font-display">
                  {subjectTitle} Pathway
                </h3>

                <ul className="space-y-3 pt-2">
                  {[
                    "School-aligned conceptual foundations",
                    "Personalized 1:1 pacing & homework review",
                    "Structured exam and coursework preparation",
                  ].map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[#CCE8E0]/70 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>{subjectPrograms.length} dedicated programs</span>
                  <span>•</span>
                  <span>{subject.gradeLevel || "Grades K–12"}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Programs in this Subject (Live from Database) */}
        <section
          id="programs"
          className="py-12 md:py-16 bg-[#F2F8F6]/60 border-y border-[#DCEEE8]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
                  Course offerings
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
                  Programs in {subjectTitle}
                </h2>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                {subjectPrograms.length}{" "}
                {subjectPrograms.length === 1 ? "program" : "programs"} available
              </div>
            </div>

            {isProgramsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Skeleton className="h-64 rounded-3xl" />
                <Skeleton className="h-64 rounded-3xl" />
                <Skeleton className="h-64 rounded-3xl" />
              </div>
            ) : subjectPrograms.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 max-w-lg mx-auto space-y-3">
                <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-900">
                  No programs published for {subjectTitle} yet
                </h3>
                <p className="text-xs text-slate-500">
                  Programs assigned to {subjectTitle} in the Admin Dashboard will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subjectPrograms.map((program) => (
                  <ProgramCard key={program._id} program={program} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Tutors in this Subject (Live from Database) */}
        {specializedTutors.length > 0 && (
          <section className="py-12 md:py-16 bg-white border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
                    Expert instructors
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
                    Our {subjectTitle} tutors
                  </h2>
                </div>
                <Link
                  href="/tutors"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A5C4C] hover:text-[#08483b] group"
                >
                  <span>Browse all tutors</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {specializedTutors.map((tutor) => (
                  <CompactMentorCard
                    key={tutor._id}
                    tutor={tutor}
                    highlightSubject={subjectTitle}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        <ConsultationBanner
          eyebrow="FIND THE RIGHT STARTING POINT"
          title={`Curious about our ${subjectTitle} tracks?`}
          subtitle="We'll recommend an ideal learning plan based on your student's school curriculum and goals."
          buttonText="Book a free consultation"
          href="/consultation"
        />
      </main>

      <Footer />
    </div>
  );
}
