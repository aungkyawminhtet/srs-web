"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Award, Eye, GraduationCap } from "lucide-react";
import type {
  EnrollmentItem,
  ProgramItem,
  StudentListItem as StudentRecord,
} from "@/lib/api/types";
import { useAllEnrollmentsQuery, useProgramsQuery } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

interface StudentManagementTabProps {
  users: StudentRecord[];
}

interface EnrolledStudentGroup {
  key: string;
  studentId?: string;
  userRecord?: StudentRecord;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  enrollments: EnrollmentItem[];
  avgProgress: number;
  certificatesCount: number;
  totalPaid: number;
  pendingPayments: number;
  approvedCount: number;
}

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

const getInvoiceNumber = (enr: EnrollmentItem): string =>
  String(
    (enr as unknown as { invoiceNumber?: string }).invoiceNumber ||
      `INV-${String(enr._id).slice(-6).toUpperCase()}`,
  );

export function StudentManagementTab({ users }: StudentManagementTabProps) {
  const { data: enrollmentsData, isLoading: loadingEnrollments } =
    useAllEnrollmentsQuery({ summary: "true" });
  const { data: programsData } = useProgramsQuery({ all: "true" });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const progParam = new URLSearchParams(window.location.search).get(
      "program",
    );
    if (progParam) {
      setProgramFilter(progParam);
    }
  }, []);

  const enrollments = useMemo(() => enrollmentsData ?? [], [enrollmentsData]);
  const programs = useMemo(() => programsData ?? [], [programsData]);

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
        return Math.round((completed / syllabus.length) * 100);
      }
      const fallback = Number(
        enr.progress ?? enr.progressPercent ?? prog?.progress ?? 0,
      );
      return Math.min(100, Math.max(0, fallback));
    };
  }, [getLinkedProgram]);

  const hasCertificate = useMemo(() => {
    return (enr: EnrollmentItem) => {
      const pct = computeProgress(enr);
      return (
        pct === 100 &&
        (enr.status === "approved" ||
          enr.status === "completed" ||
          Boolean(enr.certificateCode))
      );
    };
  }, [computeProgress]);

  const enrolledStudents = useMemo<EnrolledStudentGroup[]>(() => {
    const map = new Map<string, EnrolledStudentGroup>();

    const findUserForEnrollment = (enr: EnrollmentItem) => {
      const sid = extractId(enr.studentId);
      const emailLower = (enr.studentEmail || "").toLowerCase().trim();
      return users.find(
        (u) =>
          (sid && u._id === sid) ||
          (emailLower && u.email.toLowerCase().trim() === emailLower),
      );
    };

    for (const enr of enrollments) {
      const matchedUser = findUserForEnrollment(enr);
      const sid = extractId(enr.studentId);
      const emailLower = (matchedUser?.email || enr.studentEmail || "")
        .toLowerCase()
        .trim();
      const key = matchedUser?._id || sid || emailLower || enr._id;

      const existing = map.get(key);
      if (existing) {
        existing.enrollments.push(enr);
      } else {
        map.set(key, {
          key,
          studentId: matchedUser?.studentId || sid.slice(-6).toUpperCase(),
          userRecord: matchedUser,
          name: matchedUser?.name || enr.studentName || "Student",
          email: emailLower || "—",
          phone: matchedUser?.phone || "—",
          avatar: matchedUser?.avatar || "",
          enrollments: [enr],
          avgProgress: 0,
          certificatesCount: 0,
          totalPaid: 0,
          pendingPayments: 0,
          approvedCount: 0,
        });
      }
    }

    return Array.from(map.values())
      .map((group) => {
        let progressSum = 0;
        let certs = 0;
        let totalPaid = 0;
        let pending = 0;
        let approved = 0;

        for (const enr of group.enrollments) {
          progressSum += computeProgress(enr);
          if (hasCertificate(enr)) certs += 1;
          if (enr.status === "approved" || enr.status === "completed") {
            approved += 1;
            totalPaid += getEnrollmentAmount(enr);
          } else if (enr.status === "pending") {
            pending += 1;
          }
        }

        return {
          ...group,
          avgProgress:
            group.enrollments.length > 0
              ? Math.round(progressSum / group.enrollments.length)
              : 0,
          certificatesCount: certs,
          totalPaid,
          pendingPayments: pending,
          approvedCount: approved,
        };
      })
      .sort((a, b) => b.enrollments.length - a.enrollments.length);
  }, [enrollments, users, computeProgress, hasCertificate]);

  const programFilterOptions = useMemo(() => {
    const titles = Array.from(
      new Set(
        enrollments
          .map((e) => e.programTitle)
          .filter((t): t is string => Boolean(t)),
      ),
    );
    return [
      { value: "all", label: "All Programs" },
      ...titles.map((t) => ({ value: t, label: t })),
    ];
  }, [enrollments]);

  const filteredStudents = useMemo(() => {
    return enrolledStudents.filter((stu) => {
      if (programFilter !== "all") {
        const hasProg = stu.enrollments.some(
          (e) => e.programTitle === programFilter,
        );
        if (!hasProg) return false;
      }

      if (statusFilter === "approved" && stu.approvedCount === 0) return false;
      if (statusFilter === "pending" && stu.pendingPayments === 0) return false;
      if (statusFilter === "certified" && stu.certificatesCount === 0)
        return false;
      if (
        statusFilter === "rejected" &&
        !stu.enrollments.some((e) => e.status === "rejected")
      ) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        stu.name.toLowerCase().includes(q) ||
        stu.email.toLowerCase().includes(q) ||
        stu.phone.toLowerCase().includes(q) ||
        (stu.studentId && stu.studentId.toLowerCase().includes(q)) ||
        stu.enrollments.some(
          (e) =>
            (e.programTitle || "").toLowerCase().includes(q) ||
            (e.level || "").toLowerCase().includes(q) ||
            (e.section || "").toLowerCase().includes(q) ||
            getInvoiceNumber(e).toLowerCase().includes(q),
        )
      );
    });
  }, [enrolledStudents, programFilter, statusFilter, searchQuery]);

  const pagination = usePagination(filteredStudents, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "all" ||
    programFilter !== "all";

  const totalEnrolledStudents = enrolledStudents.length;
  const totalActiveEnrollments = enrollments.filter(
    (e) => e.status === "approved" || e.status === "completed",
  ).length;
  const totalCertificates = enrollments.filter((e) => hasCertificate(e)).length;
  const totalPendingPayments = enrollments.filter(
    (e) => e.status === "pending",
  ).length;

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Enrolled Students
          </span>
          <div className="text-2xl font-black text-[#0B1E2B] font-display">
            {totalEnrolledStudents}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Active Courses
          </span>
          <div className="text-2xl font-black text-sky-600 font-display">
            {totalActiveEnrollments}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Certificates Issued
          </span>
          <div className="text-2xl font-black text-amber-600 font-display">
            {totalCertificates}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Pending Payments
          </span>
          <div className="text-2xl font-black text-emerald-700 font-display">
            {totalPendingPayments}
          </div>
        </div>
      </div>

      {/* Enrolled Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search student, email, program, invoice..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setStatusFilter("all");
            setProgramFilter("all");
          }}
        >
          <FilterSelect
            label="Program"
            value={programFilter}
            onChange={setProgramFilter}
            options={programFilterOptions}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All Status" },
              { value: "approved", label: "Approved" },
              { value: "pending", label: "Pending Payment" },
              { value: "certified", label: "Certified (100%)" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Enrolled Courses</th>
                <th className="py-3.5 px-4">Avg Progress</th>
                <th className="py-3.5 px-4">Certificates</th>
                <th className="py-3.5 px-4">Payments</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loadingEnrollments ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td className="py-4 px-4">
                      <Skeleton className="h-4 w-40" />
                    </td>
                    <td className="py-4 px-4">
                      <Skeleton className="h-4 w-44" />
                    </td>
                    <td className="py-4 px-4">
                      <Skeleton className="h-3 w-24 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Skeleton className="h-7 w-24 ml-auto rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-14 text-center text-slate-400"
                  >
                    <GraduationCap className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">
                      No enrolled students found
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Students who enroll in a program will appear here with
                      full course, progress, certificate, and payment details.
                    </p>
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((stu) => (
                  <tr
                    key={stu.key}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-sky-100 text-sky-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {stu.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={stu.avatar}
                              alt={stu.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            stu.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/students/${encodeURIComponent(stu.key)}`}
                            className="font-bold text-slate-900 hover:text-sky-700 truncate block"
                          >
                            {stu.name}
                          </Link>
                          <div className="text-[11px] text-slate-500 truncate">
                            {stu.email}
                          </div>
                          {stu.phone !== "—" && (
                            <div className="text-[10px] text-slate-400">
                              {stu.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1 max-w-xs">
                        {stu.enrollments.slice(0, 2).map((enr) => (
                          <div
                            key={enr._id}
                            className="flex flex-wrap items-center gap-1.5"
                          >
                            <span className="font-semibold text-slate-800 truncate max-w-[170px]">
                              {enr.programTitle}
                            </span>
                            {(enr.level || enr.section) && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                {[enr.level, enr.section]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            )}
                          </div>
                        ))}
                        {stu.enrollments.length > 2 && (
                          <span className="text-[10px] font-bold text-sky-600">
                            +{stu.enrollments.length - 2} more courses
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="w-28 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-slate-500">
                            {stu.enrollments.length}{" "}
                            {stu.enrollments.length === 1
                              ? "course"
                              : "courses"}
                          </span>
                          <span className="font-mono text-sky-700">
                            {stu.avgProgress}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              stu.avgProgress === 100
                                ? "bg-emerald-500"
                                : "bg-sky-500"
                            }`}
                            style={{ width: `${stu.avgProgress}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {stu.certificatesCount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          <span>{stu.certificatesCount} Earned</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">
                          In progress
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 font-mono">
                          {stu.totalPaid.toLocaleString()} MMK
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {stu.approvedCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                              {stu.approvedCount} Paid
                            </span>
                          )}
                          {stu.pendingPayments > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              {stu.pendingPayments} Pending
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/students/${encodeURIComponent(stu.key)}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-2xs transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>
    </div>
  );
}
