"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Receipt,
  User as UserIcon,
  X,
  XCircle,
} from "lucide-react";
import type {
  AssignmentItem,
  EnrollmentItem,
  ProgramItem,
  StudentListItem as StudentRecord,
} from "@/lib/api/types";
import {
  useAllEnrollmentsQuery,
  useAssignmentsQuery,
  useProfileQuery,
  useProgramsQuery,
  useStudentsQuery,
  useUpdateEnrollmentStatusMutation,
} from "@/hooks/api";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { isAdminWorkspaceRole } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CertificateModal } from "@/components/shared/CertificateModal";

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

const getReceiptUrl = (enr: EnrollmentItem): string =>
  String(
    (enr as unknown as { receiptImage?: string }).receiptImage ||
      enr.paymentSlipUrl ||
      "",
  );

const getInvoiceNumber = (enr: EnrollmentItem): string =>
  String(
    (enr as unknown as { invoiceNumber?: string }).invoiceNumber ||
      `INV-${String(enr._id).slice(-6).toUpperCase()}`,
  );

export default function AdminStudentDetailPage() {
  const params = useParams();
  const rawId = decodeURIComponent(String(params?.id || ""));
  const rawIdLower = rawId.toLowerCase().trim();

  const { data: nextAuthSession } = useSession();
  const stored = typeof window !== "undefined" ? getStoredAuth() : null;
  const { data: profile } = useProfileQuery(
    typeof window !== "undefined" ? Boolean(getAuthToken()) : false,
  );

  const activeRole =
    [profile?.role, stored?.role, nextAuthSession?.user?.role].find((r) =>
      isAdminWorkspaceRole(r),
    ) || "admin";
  const canManagePayments =
    activeRole === "admin" ||
    activeRole === "owner" ||
    activeRole === "finance_manager";

  const { data: serverUsers, isLoading: loadingUsers } = useStudentsQuery({
    scope: "users",
  });
  const { data: enrollmentsData, isLoading: loadingEnrollments } =
    useAllEnrollmentsQuery();
  const { data: programsData } = useProgramsQuery({ all: "true" });
  const { data: assignmentsData } = useAssignmentsQuery();
  const updateStatusMutation = useUpdateEnrollmentStatusMutation();

  const [detailTab, setDetailTab] = useState<
    "courses" | "certificates" | "payments" | "assignments"
  >("courses");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(
    null,
  );
  const [previewReceipt, setPreviewReceipt] = useState<{
    url: string;
    invoice: string;
    program: string;
  } | null>(null);
  const [certificateEnrollment, setCertificateEnrollment] =
    useState<EnrollmentItem | null>(null);

  const users = useMemo(
    () => (serverUsers as unknown as StudentRecord[]) ?? [],
    [serverUsers],
  );
  const enrollments = useMemo(() => enrollmentsData ?? [], [enrollmentsData]);
  const programs = useMemo(() => programsData ?? [], [programsData]);
  const assignments = useMemo(() => assignmentsData ?? [], [assignmentsData]);

  const userRecord = useMemo(
    () =>
      users.find(
        (u) =>
          u._id === rawId ||
          u.email.toLowerCase().trim() === rawIdLower ||
          (u.studentId && u.studentId.toLowerCase() === rawIdLower),
      ),
    [users, rawId, rawIdLower],
  );

  const studentEnrollments = useMemo(() => {
    const targetUid = userRecord?._id || rawId;
    const targetEmail = (userRecord?.email || rawIdLower).toLowerCase().trim();
    return enrollments.filter((enr) => {
      const sid = extractId(enr.studentId);
      const eEmail = (enr.studentEmail || "").toLowerCase().trim();
      return (
        (targetUid && sid === targetUid) ||
        (targetEmail && eEmail === targetEmail) ||
        enr._id === rawId
      );
    });
  }, [enrollments, userRecord, rawId, rawIdLower]);

  const getLinkedProgram = useMemo(() => {
    return (enr: EnrollmentItem): ProgramItem | undefined => {
      const pid = extractId(enr.programId);
      return programs.find(
        (p) =>
          p._id === pid ||
          (enr.programTitle &&
            p.title.toLowerCase() === enr.programTitle.toLowerCase()),
      );
    };
  }, [programs]);

  const computeProgress = useMemo(() => {
    return (enr: EnrollmentItem) => {
      const prog = getLinkedProgram(enr);
      const syllabus = prog?.syllabus ?? [];
      if (syllabus.length > 0) {
        const completed = syllabus.filter(
          (m) => m.status === "completed",
        ).length;
        const pct = Math.round((completed / syllabus.length) * 100);
        return { pct, completed, total: syllabus.length, prog };
      }
      const fallback = Number(
        enr.progress ?? enr.progressPercent ?? prog?.progress ?? 0,
      );
      return {
        pct: Math.min(100, Math.max(0, fallback)),
        completed: enr.completedLessons ?? 0,
        total: enr.totalLessons ?? 0,
        prog,
      };
    };
  }, [getLinkedProgram]);

  const hasCertificate = useMemo(() => {
    return (enr: EnrollmentItem) => {
      const { pct } = computeProgress(enr);
      return (
        pct === 100 &&
        (enr.status === "approved" ||
          enr.status === "completed" ||
          Boolean(enr.certificateCode))
      );
    };
  }, [computeProgress]);

  const studentName =
    userRecord?.name || studentEnrollments[0]?.studentName || "Student";
  const studentEmail = (
    userRecord?.email ||
    studentEnrollments[0]?.studentEmail ||
    ""
  )
    .toLowerCase()
    .trim();
  const studentPhone = userRecord?.phone || "—";
  const studentGrade = userRecord?.grade || "—";
  const studentAvatar = userRecord?.avatar || "";
  const studentIdCode =
    userRecord?.studentId || rawId.slice(-6).toUpperCase();
  const fbMessengerName =
    studentEnrollments.find((e) => e.fbMessengerName)?.fbMessengerName || "";

  const stats = useMemo(() => {
    let progressSum = 0;
    let certs = 0;
    let totalPaid = 0;
    for (const enr of studentEnrollments) {
      progressSum += computeProgress(enr).pct;
      if (hasCertificate(enr)) certs += 1;
      if (enr.status === "approved" || enr.status === "completed") {
        totalPaid += getEnrollmentAmount(enr);
      }
    }
    return {
      avgProgress:
        studentEnrollments.length > 0
          ? Math.round(progressSum / studentEnrollments.length)
          : 0,
      certs,
      totalPaid,
    };
  }, [studentEnrollments, computeProgress, hasCertificate]);

  const studentAssignments = useMemo(() => {
    const enrolledProgramIds = new Set(
      studentEnrollments.map((e) => extractId(e.programId)),
    );
    const enrolledTitles = new Set(
      studentEnrollments.map((e) => (e.programTitle || "").toLowerCase()),
    );
    const uid = userRecord?._id || "";

    return assignments
      .filter((a: AssignmentItem) => {
        const aCourseId = extractId(a.programId || a.courseId);
        const aTitle = (a.courseTitle || a.course || "").toLowerCase();
        const hasSub = (a.submissions || []).some(
          (sub) =>
            (studentEmail &&
              (sub.studentEmail || "").toLowerCase() === studentEmail) ||
            (uid && String(sub.studentId || "") === uid),
        );
        return (
          hasSub ||
          (aCourseId && enrolledProgramIds.has(aCourseId)) ||
          (aTitle && enrolledTitles.has(aTitle))
        );
      })
      .map((a) => {
        const submission = (a.submissions || []).find(
          (sub) =>
            (studentEmail &&
              (sub.studentEmail || "").toLowerCase() === studentEmail) ||
            (uid && String(sub.studentId || "") === uid),
        );
        return { assignment: a, submission };
      });
  }, [studentEnrollments, assignments, studentEmail, userRecord]);

  const handlePaymentDecision = async (
    enr: EnrollmentItem,
    status: "approved" | "rejected",
  ) => {
    setUpdatingPaymentId(enr._id);
    try {
      await updateStatusMutation.mutateAsync({ id: enr._id, status });
      setNotice(`Enrollment ${getInvoiceNumber(enr)} marked as ${status}.`);
      setTimeout(() => setNotice(null), 3500);
    } catch (err: unknown) {
      setErrorNotice(
        err instanceof Error ? err.message : "Failed to update enrollment.",
      );
      setTimeout(() => setErrorNotice(null), 4500);
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  if (loadingUsers || loadingEnrollments) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (!userRecord && studentEnrollments.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Student Not Found
        </h2>
        <p className="text-xs text-slate-500">
          This student record could not be found or has no enrollments.
        </p>
        <Link
          href="/admin/students?tab=students"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Student Management</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Toasts */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {errorNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-rose-200 border border-rose-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Back Link */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/students?tab=students"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Student Management</span>
        </Link>
      </div>

      {/* Student Profile Hero Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-sky-100 text-sky-700 font-black text-xl flex items-center justify-center shrink-0 border-2 border-sky-50 shadow-xs">
              {studentAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={studentAvatar}
                  alt={studentName}
                  className="w-full h-full object-cover"
                />
              ) : (
                studentName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-[#0B1E2B] font-display truncate">
                  {studentName}
                </h1>
                {studentIdCode && (
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-mono text-[11px] font-bold">
                    {studentIdCode}
                  </span>
                )}
                <Badge
                  variant="outline"
                  className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-[11px]"
                >
                  {userRecord?.status || "Active"}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1.5">
                {studentEmail && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {studentEmail}
                  </span>
                )}
                {studentPhone !== "—" && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {studentPhone}
                  </span>
                )}
                {studentGrade !== "—" && (
                  <span className="inline-flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                    {studentGrade}
                  </span>
                )}
                {fbMessengerName && (
                  <span className="inline-flex items-center gap-1.5 text-sky-700 font-semibold">
                    <MessageSquare className="w-3.5 h-3.5" />
                    FB: {fbMessengerName}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/70">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                Courses
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-white font-display">
                {studentEnrollments.length}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-800/60">
              <div className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400">
                Avg Progress
              </div>
              <div className="text-lg font-black text-sky-700 dark:text-sky-200 font-mono">
                {stats.avgProgress}%
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-800/60">
              <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                Certificates
              </div>
              <div className="text-lg font-black text-amber-700 dark:text-amber-300 font-display">
                {stats.certs}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/60">
              <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                Total Paid
              </div>
              <div className="text-base font-black text-emerald-800 dark:text-emerald-300 font-mono">
                {stats.totalPaid.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Card with Sub-Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-5 sm:px-6 pt-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
          {[
            {
              id: "courses" as const,
              label: `Courses & Progress (${studentEnrollments.length})`,
              icon: BookOpen,
            },
            {
              id: "certificates" as const,
              label: `Certificates (${stats.certs})`,
              icon: Award,
            },
            {
              id: "payments" as const,
              label: `Payments (${studentEnrollments.length})`,
              icon: CreditCard,
            },
            {
              id: "assignments" as const,
              label: `Assignments (${studentAssignments.length})`,
              icon: FileCheck2,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = detailTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setDetailTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-sky-600 text-sky-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* TAB 1: COURSES & SYLLABUS PROGRESS */}
          {detailTab === "courses" && (
            <div className="space-y-4">
              {studentEnrollments.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  No enrolled courses yet.
                </div>
              ) : (
                studentEnrollments.map((enr) => {
                  const { pct, completed, total, prog } = computeProgress(enr);
                  const certified = hasCertificate(enr);
                  return (
                    <div
                      key={enr._id}
                      className="rounded-2xl border border-slate-200/80 p-5 bg-slate-50/40 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-black text-slate-900">
                              {enr.programTitle}
                            </h3>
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
                            {certified && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                                <Award className="w-3 h-3 text-amber-600" />
                                <span>Certified</span>
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                            <span>
                              Advisor:{" "}
                              <strong className="text-slate-700">
                                {enr.advisorName ||
                                  prog?.tutorName ||
                                  "Assigned Advisor"}
                              </strong>
                            </span>
                            {(enr.level || enr.section) && (
                              <>
                                <span>·</span>
                                <span className="font-semibold text-sky-700">
                                  {[enr.level, enr.section]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-base font-black font-mono text-sky-700">
                            {pct}%
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {completed}/{total} modules completed
                          </div>
                        </div>
                      </div>

                      <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pct === 100 ? "bg-emerald-500" : "bg-sky-500"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {prog?.syllabus && prog.syllabus.length > 0 && (
                        <div className="pt-2 space-y-2">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Syllabus Modules
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {prog.syllabus.map((mod, idx) => {
                              const st = mod.status || "pending";
                              return (
                                <div
                                  key={idx}
                                  className="px-3 py-2.5 rounded-xl bg-white border border-slate-200/70 flex items-center justify-between gap-2 text-xs"
                                >
                                  <span className="font-semibold text-slate-800 truncate">
                                    {idx + 1}. {mod.title}
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${
                                      st === "completed"
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : st === "in_progress"
                                          ? "bg-sky-50 text-sky-700 border-sky-200"
                                          : "bg-slate-100 text-slate-500 border-slate-200"
                                    }`}
                                  >
                                    {st === "completed" && (
                                      <CheckCircle2 className="w-3 h-3" />
                                    )}
                                    {st === "in_progress" && (
                                      <Clock className="w-3 h-3" />
                                    )}
                                    {st === "pending" && (
                                      <Circle className="w-2.5 h-2.5" />
                                    )}
                                    <span>
                                      {st === "completed"
                                        ? "Done"
                                        : st === "in_progress"
                                          ? "Active"
                                          : "Pending"}
                                    </span>
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: CERTIFICATES */}
          {detailTab === "certificates" && (
            <div className="space-y-3">
              {studentEnrollments.map((enr) => {
                const { pct, completed, total } = computeProgress(enr);
                const unlocked = hasCertificate(enr);
                return (
                  <div
                    key={enr._id}
                    className={`p-4 sm:p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
                      unlocked
                        ? "bg-gradient-to-r from-amber-50/80 to-sky-50/70 border-amber-200"
                        : "bg-slate-50 border-slate-200/80"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          unlocked
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-200/70 text-slate-400"
                        }`}
                      >
                        <Award className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-black text-slate-900 truncate">
                          {enr.programTitle}
                        </div>
                        {unlocked ? (
                          <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2 mt-0.5">
                            <span className="font-mono font-bold text-amber-800">
                              {enr.certificateCode ||
                                `CERT-${new Date().getFullYear()}-${String(enr._id).slice(-6).toUpperCase()}`}
                            </span>
                            {enr.certificateIssuedAt && (
                              <span>
                                · Issued{" "}
                                {new Date(
                                  enr.certificateIssuedAt,
                                ).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-500 mt-0.5">
                            {pct}% complete ({completed}/{total} modules) —
                            unlocks automatically at 100%
                          </div>
                        )}
                      </div>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => setCertificateEnrollment(enr)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>View / Print Certificate</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-slate-200/70 text-slate-600 text-[11px] font-bold">
                        Locked ({pct}%)
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: PAYMENTS & RECEIPTS */}
          {detailTab === "payments" && (
            <div className="space-y-3">
              {studentEnrollments.map((enr) => {
                const amount = getEnrollmentAmount(enr);
                const receiptUrl = getReceiptUrl(enr);
                const invoice = getInvoiceNumber(enr);
                const isUpdating = updatingPaymentId === enr._id;
                return (
                  <div
                    key={enr._id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-md">
                          {invoice}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {enr.programTitle}
                        </span>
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
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                        <span>
                          Amount:{" "}
                          <strong className="text-slate-900 font-mono">
                            {amount.toLocaleString()} MMK
                          </strong>
                        </span>
                        <span>Method: {enr.paymentMethod}</span>
                        {enr.paymentDate && (
                          <span>
                            Date:{" "}
                            {new Date(enr.paymentDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {receiptUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewReceipt({
                              url: receiptUrl,
                              invoice,
                              program: enr.programTitle,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>View Receipt</span>
                        </button>
                      )}

                      {canManagePayments && enr.status === "pending" && (
                        <>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handlePaymentDecision(enr, "approved")
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handlePaymentDecision(enr, "rejected")
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: ASSIGNMENTS & SUBMISSIONS */}
          {detailTab === "assignments" && (
            <div className="space-y-3">
              {studentAssignments.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <FileCheck2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  No assignments found for this student&apos;s enrolled courses
                  yet.
                </div>
              ) : (
                studentAssignments.map(({ assignment, submission }) => (
                  <div
                    key={assignment._id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {assignment.title}
                        </span>
                        <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                          {assignment.courseTitle || assignment.course}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                        <span>Due: {assignment.dueDate || "—"}</span>
                        <span>Advisor: {assignment.advisorName}</span>
                        {submission?.score && (
                          <span className="font-bold text-emerald-700">
                            Score: {submission.score}
                          </span>
                        )}
                      </div>
                      {submission?.feedback && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-1">
                          Feedback: {submission.feedback}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {submission?.reportFileUrl && (
                        <a
                          href={submission.reportFileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                        >
                          <span>Submission</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <Badge
                        variant="outline"
                        className={
                          submission?.status === "reviewed"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]"
                            : submission
                              ? "bg-sky-50 text-sky-700 border-sky-200 text-[10px]"
                              : "bg-amber-50 text-amber-800 border-amber-200 text-[10px]"
                        }
                      >
                        {submission?.status === "reviewed"
                          ? "Graded"
                          : submission
                            ? "Submitted"
                            : "Assigned"}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Receipt Lightbox */}
      {previewReceipt && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-mono font-bold text-sky-700">
                  {previewReceipt.invoice}
                </div>
                <div className="text-sm font-black text-slate-900">
                  {previewReceipt.program}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 max-h-[70vh] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewReceipt.url}
                alt={previewReceipt.invoice}
                className="w-full h-auto max-h-[68vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Certificate Viewer */}
      {certificateEnrollment &&
        (() => {
          const prog = getLinkedProgram(certificateEnrollment);
          return (
            <CertificateModal
              open={true}
              onClose={() => setCertificateEnrollment(null)}
              studentName={certificateEnrollment.studentName || studentName}
              programTitle={certificateEnrollment.programTitle}
              advisorName={
                certificateEnrollment.advisorName ||
                prog?.tutorName ||
                "Academic Faculty"
              }
              subject={prog?.subject || prog?.category}
              modulesCount={
                prog?.syllabus?.length || certificateEnrollment.totalLessons
              }
              certificateCode={certificateEnrollment.certificateCode}
              issuedAt={certificateEnrollment.certificateIssuedAt}
            />
          );
        })()}
    </div>
  );
}
