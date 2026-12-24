"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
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
import { Skeleton } from "@/components/ui/skeleton";
import { CertificateModal } from "@/components/shared/CertificateModal";
import {
  STUDENT_DEFAULTS,
  STUDENT_DETAIL_TABS,
  type StudentDetailTabId,
} from "@/constants/admin/students";
import { StudentDetailHeader } from "./(components)/StudentDetailHeader";
import { StudentCoursesSection } from "./(components)/StudentCoursesSection";
import { StudentCertificatesSection } from "./(components)/StudentCertificatesSection";
import {
  StudentPaymentsSection,
  type ReceiptPreviewState,
} from "./(components)/StudentPaymentsSection";
import { StudentAssignmentsSection } from "./(components)/StudentAssignmentsSection";
import { ReceiptPreviewModal } from "./(components)/ReceiptPreviewModal";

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

  const [detailTab, setDetailTab] = useState<StudentDetailTabId>("courses");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(
    null,
  );
  const [previewReceipt, setPreviewReceipt] =
    useState<ReceiptPreviewState | null>(null);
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
    userRecord?.name ||
    studentEnrollments[0]?.studentName ||
    STUDENT_DEFAULTS.fallbackStudentName;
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
  const studentIdCode = userRecord?.studentId || rawId.slice(-6).toUpperCase();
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

  const tabCounts: Record<StudentDetailTabId, number> = {
    courses: studentEnrollments.length,
    certificates: stats.certs,
    payments: studentEnrollments.length,
    assignments: studentAssignments.length,
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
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

      <StudentDetailHeader
        studentName={studentName}
        studentIdCode={studentIdCode}
        status={userRecord?.status || "Active"}
        studentAvatar={studentAvatar}
        studentEmail={studentEmail}
        studentPhone={studentPhone}
        studentGrade={studentGrade}
        fbMessengerName={fbMessengerName}
        coursesCount={studentEnrollments.length}
        avgProgress={stats.avgProgress}
        certsCount={stats.certs}
        totalPaid={stats.totalPaid}
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-5 sm:px-6 pt-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
          {STUDENT_DETAIL_TABS.map((t) => {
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
                <span>
                  {t.baseLabel} ({tabCounts[t.id]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {detailTab === "courses" && (
            <StudentCoursesSection
              enrollments={studentEnrollments}
              computeProgress={computeProgress}
              hasCertificate={hasCertificate}
            />
          )}

          {detailTab === "certificates" && (
            <StudentCertificatesSection
              enrollments={studentEnrollments}
              computeProgress={computeProgress}
              hasCertificate={hasCertificate}
              onViewCertificate={setCertificateEnrollment}
            />
          )}

          {detailTab === "payments" && (
            <StudentPaymentsSection
              enrollments={studentEnrollments}
              canManagePayments={canManagePayments}
              updatingPaymentId={updatingPaymentId}
              getEnrollmentAmount={getEnrollmentAmount}
              getReceiptUrl={getReceiptUrl}
              getInvoiceNumber={getInvoiceNumber}
              onPreviewReceipt={setPreviewReceipt}
              onPaymentDecision={handlePaymentDecision}
            />
          )}

          {detailTab === "assignments" && (
            <StudentAssignmentsSection
              studentAssignments={studentAssignments}
            />
          )}
        </div>
      </div>

      <ReceiptPreviewModal
        previewReceipt={previewReceipt}
        onClose={() => setPreviewReceipt(null)}
      />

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
                STUDENT_DEFAULTS.fallbackFacultyLabel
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
