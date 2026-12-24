"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import {
  useAllEnrollmentsQuery,
  useProgramQuery,
  useSubjectsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PROGRAM_DEFAULTS,
  PROGRAM_DETAIL_TABS,
  type ProgramDetailTabId,
} from "@/constants/admin/programs";
import { ProgramDetailHeader } from "./(components)/ProgramDetailHeader";
import { ProgramInformationCard } from "./(components)/ProgramInformationCard";
import { ProgramSyllabusSection } from "./(components)/ProgramSyllabusSection";
import { ProgramEnrolledStudentsSection } from "./(components)/ProgramEnrolledStudentsSection";
import { ProgramMentorsSection } from "./(components)/ProgramMentorsSection";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

export default function AdminProgramDetailPage() {
  const params = useParams();
  const programId = decodeURIComponent(String(params?.id || ""));

  const { data: program, isLoading: loadingProgram } =
    useProgramQuery(programId);
  const { data: enrollmentsData, isLoading: loadingEnrollments } =
    useAllEnrollmentsQuery({ summary: "true" });
  const { data: tutorsData } = useTutorsQuery({ all: "true" });
  const { data: subjectsData } = useSubjectsQuery();

  const [activeTab, setActiveTab] = useState<ProgramDetailTabId>("overview");

  const enrollments = useMemo(() => enrollmentsData ?? [], [enrollmentsData]);
  const tutors = useMemo(() => tutorsData ?? [], [tutorsData]);
  const subjects = useMemo(() => subjectsData ?? [], [subjectsData]);

  const programEnrollments = useMemo(() => {
    if (!program) return [];
    return enrollments.filter(
      (enr) =>
        extractId(enr.programId) === program._id ||
        (enr.programTitle || "").toLowerCase() === program.title.toLowerCase(),
    );
  }, [enrollments, program]);

  const activeStudentsCount = useMemo(() => {
    const keys = new Set(
      programEnrollments
        .filter((e) => e.status !== "rejected")
        .map(
          (e) =>
            extractId(e.studentId) ||
            (e.studentEmail || "").toLowerCase().trim() ||
            e._id,
        ),
    );
    return keys.size;
  }, [programEnrollments]);

  const connectedMentors = useMemo(() => {
    if (!program) return [];
    const ids = new Set<string>([
      ...(program.instructorIds || []).map(extractId).filter(Boolean),
      extractId(program.tutorId),
    ]);
    return tutors.filter(
      (t) =>
        ids.has(t._id) ||
        (t.programIds || []).some((pid) => extractId(pid) === program._id),
    );
  }, [program, tutors]);

  const connectedSubjectName = useMemo(() => {
    if (!program) return PROGRAM_DEFAULTS.subject;
    const sid = extractId(program.subjectId);
    const subj = subjects.find((s) => s._id === sid);
    return (
      subj?.name ||
      subj?.title ||
      program.subject ||
      program.curriculum ||
      PROGRAM_DEFAULTS.subject
    );
  }, [program, subjects]);

  const syllabus = program?.syllabus ?? [];
  const totalModules = syllabus.length;
  const completedModules = syllabus.filter(
    (m) => m.status === "completed",
  ).length;
  const inProgressModules = syllabus.filter(
    (m) => m.status === "in_progress",
  ).length;
  const progressPct =
    totalModules > 0
      ? Math.round((completedModules / totalModules) * 100)
      : program?.progress ?? 0;

  const certificatesCount = useMemo(
    () =>
      programEnrollments.filter(
        (enr) =>
          (progressPct === 100 &&
            (enr.status === "approved" || enr.status === "completed")) ||
          Boolean(enr.certificateCode),
      ).length,
    [programEnrollments, progressPct],
  );

  if (loadingProgram) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Program Not Found
        </h2>
        <p className="text-xs text-slate-500">
          This program does not exist or has been deleted.
        </p>
        <Link
          href="/admin/programs"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Programs</span>
        </Link>
      </div>
    );
  }

  const tabCounts: Record<ProgramDetailTabId, number> = {
    overview: totalModules,
    students: programEnrollments.length,
    mentors: connectedMentors.length,
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <ProgramDetailHeader
        programId={program._id}
        programTitle={program.title}
      />

      <ProgramInformationCard
        program={program}
        connectedSubjectName={connectedSubjectName}
        activeStudentsCount={activeStudentsCount}
        connectedMentorsCount={connectedMentors.length}
        progressPct={progressPct}
        completedModules={completedModules}
        totalModules={totalModules}
        inProgressModules={inProgressModules}
        certificatesCount={certificatesCount}
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-5 sm:px-6 pt-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
          {PROGRAM_DETAIL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-sky-600 text-sky-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>
                  {tab.baseLabel} ({tabCounts[tab.id]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === "overview" && (
            <ProgramSyllabusSection
              features={program.features}
              syllabus={syllabus}
              completedModules={completedModules}
              totalModules={totalModules}
              progressPct={progressPct}
            />
          )}

          {activeTab === "students" && (
            <ProgramEnrolledStudentsSection
              enrollments={programEnrollments}
              isLoading={loadingEnrollments}
              progressPct={progressPct}
            />
          )}

          {activeTab === "mentors" && (
            <ProgramMentorsSection mentors={connectedMentors} />
          )}
        </div>
      </div>
    </div>
  );
}
