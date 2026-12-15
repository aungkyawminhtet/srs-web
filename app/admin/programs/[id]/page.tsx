"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  DollarSign,
  ExternalLink,
  Eye,
  GraduationCap,
  Layers,
  Mail,
  Star,
  Users,
} from "lucide-react";
import {
  useAllEnrollmentsQuery,
  useProgramQuery,
  useSubjectsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import type { EnrollmentItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

const getEnrollmentAmount = (enr: EnrollmentItem): number =>
  Number((enr as unknown as { amount?: number }).amount ?? enr.amountPaid ?? 0);

export default function AdminProgramDetailPage() {
  const params = useParams();
  const programId = decodeURIComponent(String(params?.id || ""));

  const { data: program, isLoading: loadingProgram } =
    useProgramQuery(programId);
  const { data: enrollmentsData, isLoading: loadingEnrollments } =
    useAllEnrollmentsQuery({ summary: "true" });
  const { data: tutorsData } = useTutorsQuery({ all: "true" });
  const { data: subjectsData } = useSubjectsQuery();

  const [activeTab, setActiveTab] = useState<
    "overview" | "students" | "mentors"
  >("overview");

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
    if (!program) return "General";
    const sid = extractId(program.subjectId);
    const subj = subjects.find((s) => s._id === sid);
    return subj?.name || subj?.title || program.subject || program.curriculum || "General";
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

  const priceDisplay =
    program.priceText ||
    (program.tuitionFee
      ? `$${program.tuitionFee}/month`
      : program.price
        ? `$${program.price}/month`
        : "—");

  const statusLabel =
    program.status === "draft"
      ? "Draft"
      : program.status === "archived" || program.isActive === false
        ? "Archived"
        : "Published";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/programs"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Programs</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            href={`/admin/students?tab=students&program=${encodeURIComponent(program.title)}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-xs font-bold transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manage Enrolled Students</span>
          </Link>
          <Link
            href={`/programs/${program._id}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs transition-colors"
          >
            <span>Public Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Program Hero Summary Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Cover Thumbnail */}
          <div className="w-full lg:w-64 h-40 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            {program.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={program.thumbnail}
                alt={program.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-sky-50 text-sky-600">
                <BookOpen className="w-10 h-10" />
              </div>
            )}
          </div>

          {/* Core Metadata */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-bold"
              >
                {connectedSubjectName}
              </Badge>
              <Badge
                variant="outline"
                className="bg-slate-100 text-slate-700 border-slate-200 text-[11px] font-semibold"
              >
                {program.gradeLevel || program.level || "All Levels"}
              </Badge>
              <Badge
                variant="outline"
                className={
                  statusLabel === "Published"
                    ? "bg-sky-50 text-sky-700 border-sky-200 text-[11px] font-bold"
                    : "bg-amber-50 text-amber-800 border-amber-200 text-[11px] font-bold"
                }
              >
                {statusLabel}
              </Badge>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display tracking-tight">
                {program.title}
              </h1>
              {program.headline && program.headline !== program.description && (
                <p className="text-sm font-semibold text-sky-700 mt-0.5">
                  {program.headline}
                </p>
              )}
              {(program.overview || program.description) && (
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-3xl">
                  {program.overview || program.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                <span>{priceDisplay}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600" />
                <span>
                  {program.format || "One-to-one"} · {program.duration || "60 min"} ·{" "}
                  {program.lessonsCount || 8} lessons
                </span>
              </span>
              {program.scheduleOptions && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{program.scheduleOptions}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 4 KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-800/60">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Enrolled Students
            </div>
            <div className="text-2xl font-black text-sky-800 dark:text-sky-200 font-display mt-0.5">
              {activeStudentsCount}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Connected Mentors
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-display mt-0.5">
              {connectedMentors.length}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/60">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Syllabus Progress
              </span>
              <span className="text-xs font-black font-mono text-emerald-800 dark:text-emerald-300">
                {progressPct}%
              </span>
            </div>
            <div className="w-full h-2 bg-emerald-100 dark:bg-emerald-950 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 font-medium mt-1">
              {completedModules}/{totalModules} completed
              {inProgressModules > 0 ? ` · ${inProgressModules} active` : ""}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-800/60">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Certificates Issued
            </div>
            <div className="text-2xl font-black text-amber-700 dark:text-amber-300 font-display mt-0.5">
              {certificatesCount}
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabbed Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-5 sm:px-6 pt-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
          {[
            {
              id: "overview" as const,
              label: `Overview & Syllabus (${totalModules})`,
              icon: BookOpen,
            },
            {
              id: "students" as const,
              label: `Enrolled Students (${programEnrollments.length})`,
              icon: Users,
            },
            {
              id: "mentors" as const,
              label: `Connected Mentors (${connectedMentors.length})`,
              icon: GraduationCap,
            },
          ].map((tab) => {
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
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6">
          {/* TAB 1: OVERVIEW & SYLLABUS */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {program.features && program.features.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Learning Outcomes &amp; Highlights
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {program.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5 text-xs text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Syllabus Modules ({totalModules})
                  </h2>
                  <span className="text-xs font-bold font-mono text-sky-700">
                    {completedModules}/{totalModules} completed ({progressPct}%)
                  </span>
                </div>

                {syllabus.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-slate-100">
                    No syllabus modules added yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {syllabus.map((mod, idx) => {
                      const st = mod.status || "pending";
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                                st === "completed"
                                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                                  : st === "in_progress"
                                    ? "bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
                                    : "bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                              }`}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-slate-900">
                                  {mod.title}
                                </h3>
                                {mod.hours && (
                                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-500">
                                    {mod.hours}h
                                  </span>
                                )}
                              </div>
                              {(mod.description || mod.desc) && (
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  {mod.description || mod.desc}
                                </p>
                              )}
                              {mod.topics && mod.topics.length > 0 && (
                                <ul className="pt-1 space-y-1 text-[11px] text-slate-500 list-disc list-inside">
                                  {mod.topics.map((t, ti) => (
                                    <li key={ti}>{t}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 border self-start ${
                              st === "completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : st === "in_progress"
                                  ? "bg-sky-50 text-sky-700 border-sky-200"
                                  : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {st === "completed" && (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            {st === "in_progress" && (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {st === "pending" && (
                              <Circle className="w-3 h-3" />
                            )}
                            <span>
                              {st === "completed"
                                ? "Completed"
                                : st === "in_progress"
                                  ? "In Progress"
                                  : "Pending"}
                            </span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ENROLLED STUDENTS */}
          {activeTab === "students" && (
            <div>
              {loadingEnrollments ? (
                <Skeleton className="h-40 w-full rounded-2xl" />
              ) : programEnrollments.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  No students enrolled in this program yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Level &amp; Section</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Certificate</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {programEnrollments.map((enr) => {
                        const studentKey =
                          extractId(enr.studentId) ||
                          (enr.studentEmail || "").toLowerCase().trim() ||
                          enr._id;
                        const certified =
                          (progressPct === 100 &&
                            (enr.status === "approved" ||
                              enr.status === "completed")) ||
                          Boolean(enr.certificateCode);
                        return (
                          <tr
                            key={enr._id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900">
                                {enr.studentName || "Student"}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {enr.studentEmail || "—"}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 font-medium">
                              {[enr.level, enr.section]
                                .filter(Boolean)
                                .join(" · ") || "—"}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold font-mono text-slate-900">
                                {getEnrollmentAmount(enr).toLocaleString()} MMK
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {enr.paymentMethod}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <Badge
                                variant="outline"
                                className={
                                  enr.status === "approved" ||
                                  enr.status === "completed"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-[10px]"
                                    : enr.status === "rejected"
                                      ? "bg-rose-50 text-rose-700 border-rose-200 capitalize text-[10px]"
                                      : "bg-amber-50 text-amber-800 border-amber-200 capitalize text-[10px]"
                                }
                              >
                                {enr.status}
                              </Badge>
                            </td>
                            <td className="py-3.5 px-4">
                              {certified ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                                  <Award className="w-3 h-3 text-amber-600" />
                                  <span>Earned</span>
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[11px]">
                                  {progressPct}%
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <Link
                                href={`/admin/students/${encodeURIComponent(studentKey)}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Student Detail</span>
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CONNECTED MENTORS */}
          {activeTab === "mentors" && (
            <div>
              {connectedMentors.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <GraduationCap className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  No mentors connected to this program yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {connectedMentors.map((tutor) => (
                    <div
                      key={tutor._id}
                      className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-sky-100 text-sky-700 font-bold text-sm flex items-center justify-center shrink-0">
                          {tutor.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={tutor.avatar}
                              alt={tutor.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            tutor.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            {tutor.name}
                          </div>
                          <div className="text-xs text-sky-700 font-semibold truncate">
                            {tutor.title || tutor.role || "Academic Mentor"}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                            {tutor.email && (
                              <span className="inline-flex items-center gap-1 truncate">
                                <Mail className="w-3 h-3 text-slate-400" />
                                {tutor.email}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              {(tutor.rating ?? 4.9).toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Link
                        href={`/admin/tutors/${tutor._id}`}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-slate-700 hover:text-sky-700 text-xs font-bold shrink-0 transition-colors"
                      >
                        Profile
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
