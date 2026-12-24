"use client";

import React from "react";
import Link from "next/link";
import { Award, Eye, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { EnrollmentItem } from "@/lib/api/types";
import { PROGRAM_ENROLLED_STUDENTS_HEADERS } from "@/constants/admin/programs";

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

interface ProgramEnrolledStudentsSectionProps {
  enrollments: EnrollmentItem[];
  isLoading: boolean;
  progressPct: number;
}

export function ProgramEnrolledStudentsSection({
  enrollments,
  isLoading,
  progressPct,
}: ProgramEnrolledStudentsSectionProps) {
  if (isLoading) {
    return <Skeleton className="h-40 w-full rounded-2xl" />;
  }

  if (enrollments.length === 0) {
    return (
      <div className="py-12 text-center text-slate-400 text-xs">
        <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        No students enrolled in this program yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
            {PROGRAM_ENROLLED_STUDENTS_HEADERS.map((header, idx) => (
              <th
                key={header}
                className={`py-3 px-4 ${
                  idx === PROGRAM_ENROLLED_STUDENTS_HEADERS.length - 1
                    ? "text-right"
                    : ""
                }`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {enrollments.map((enr) => {
            const studentKey =
              extractId(enr.studentId) ||
              (enr.studentEmail || "").toLowerCase().trim() ||
              enr._id;
            const certified =
              (progressPct === 100 &&
                (enr.status === "approved" || enr.status === "completed")) ||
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
                  {[enr.level, enr.section].filter(Boolean).join(" · ") || "—"}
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
                      enr.status === "approved" || enr.status === "completed"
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
  );
}
