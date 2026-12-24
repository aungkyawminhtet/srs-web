"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  Eye,
  MessageSquare,
  Award,
  ArrowUpRight,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  MY_LEARNING_EMPTY_STATE,
  MY_LEARNING_HEADER,
  MY_LEARNING_STATUS_OPTIONS,
  MY_LEARNING_TABLE_HEADERS,
} from "@/constants/dashboard/my-learning";

export function computeEnrollmentProgress(
  enr: EnrollmentItem,
  prog?: ProgramItem
): { pct: number; completed: number; total: number } {
  const syllabus = prog?.syllabus ?? [];
  if (syllabus.length > 0) {
    const completed = syllabus.filter((m) => m.status === "completed").length;
    const pct = Math.round((completed / syllabus.length) * 100);
    return { pct, completed, total: syllabus.length };
  }
  const fallbackPct = Number(
    enr.progress ?? enr.progressPercent ?? prog?.progress ?? 0
  );
  return {
    pct: Math.min(100, Math.max(0, fallbackPct)),
    completed: enr.completedLessons ?? 0,
    total: enr.totalLessons ?? 0,
  };
}

interface EnrolledCoursesTableProps {
  enrollments: EnrollmentItem[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  getLinkedProgram: (enr: EnrollmentItem) => ProgramItem | undefined;
  onSelectEnrollment: (enr: EnrollmentItem) => void;
  onOpenCertificate: (enr: EnrollmentItem) => void;
}

export function EnrolledCoursesTable({
  enrollments,
  isLoading,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  getLinkedProgram,
  onSelectEnrollment,
  onOpenCertificate,
}: EnrolledCoursesTableProps) {
  const pagination = usePagination(enrollments, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={MY_LEARNING_HEADER.searchPlaceholder}
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onStatusFilterChange("all");
        }}
      >
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={MY_LEARNING_STATUS_OPTIONS}
        />
      </TableToolbar>

      <Table className="text-xs">
        <TableHeader className="bg-slate-50/75">
          <TableRow>
            {MY_LEARNING_TABLE_HEADERS.map((col) => (
              <TableHead
                key={col.label}
                className={`py-3.5 ${
                  col.label === "Program" || col.label === "Actions"
                    ? "px-4"
                    : "px-3"
                } font-bold text-slate-500 ${
                  col.align === "right" ? "text-right" : ""
                }`}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="py-4 px-4">
                  <Skeleton className="h-4 w-48" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-3 w-24 rounded-full" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </TableCell>
                <TableCell className="py-4 px-4 text-right">
                  <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                </TableCell>
              </TableRow>
            ))
          ) : enrollments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                <GraduationCap className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                <div>{MY_LEARNING_EMPTY_STATE.message}</div>
                <Link
                  href={MY_LEARNING_EMPTY_STATE.ctaHref}
                  className="inline-block mt-2 text-xs font-bold text-[#0A5C4C] hover:underline"
                >
                  {MY_LEARNING_EMPTY_STATE.ctaLabel}
                </Link>
              </TableCell>
            </TableRow>
          ) : (
            pagination.pageItems.map((enr) => {
              const prog = getLinkedProgram(enr);
              const { pct, completed, total } = computeEnrollmentProgress(
                enr,
                prog
              );
              const hasCertificate =
                pct === 100 &&
                (enr.status === "approved" ||
                  enr.status === "completed" ||
                  Boolean(enr.certificateCode));

              return (
                <TableRow key={enr._id} className="hover:bg-slate-50/60">
                  <TableCell className="py-4 px-4 font-bold text-slate-900">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/dashboard/my-learning/${enr._id}`}
                        className="hover:text-[#0A5C4C] transition-colors"
                      >
                        {enr.programTitle}
                      </Link>
                      {hasCertificate && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                          <Award className="w-3 h-3 text-amber-600" />
                          <span>Certified</span>
                        </span>
                      )}
                    </div>
                    {(enr.level || enr.section) && (
                      <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                        {[enr.level, enr.section].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="py-4 px-3 text-slate-600">
                    {prog?.subject || prog?.category || "General"}
                  </TableCell>
                  <TableCell className="py-4 px-3 text-slate-700 font-medium">
                    {enr.advisorName || prog?.tutorName || "Assigned Advisor"}
                  </TableCell>
                  <TableCell className="py-4 px-3">
                    <div className="space-y-1 min-w-[130px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pct === 100 ? "bg-emerald-500" : "bg-sky-500"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-bold font-mono text-slate-700 w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                      {total > 0 && (
                        <div className="text-[10px] text-slate-400 font-medium">
                          {completed}/{total} modules completed
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 px-3">
                    <Badge
                      variant="outline"
                      className={
                        enr.status === "approved" || enr.status === "completed"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                          : enr.status === "rejected"
                          ? "bg-rose-50 text-rose-700 border-rose-200 capitalize"
                          : "bg-amber-50 text-amber-800 border-amber-200 capitalize"
                      }
                    >
                      {pct === 100 && enr.status === "approved"
                        ? "Completed"
                        : enr.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {hasCertificate && (
                        <button
                          type="button"
                          onClick={() => onOpenCertificate(enr)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-bold cursor-pointer transition-colors"
                          title="View Certificate of Completion"
                        >
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          <span>Certificate</span>
                        </button>
                      )}
                      <Link
                        href={`/dashboard/my-learning/${enr._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EAF5F2] hover:bg-[#d7eee8] text-[#0A5C4C] text-[11px] font-bold transition-colors"
                        title="Open course workspace"
                      >
                        <span>View workspace</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onSelectEnrollment(enr)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                        title="Quick overview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <Link
                        href={`/dashboard/messages?advisor=${encodeURIComponent(
                          enr.advisorName || prog?.tutorName || ""
                        )}`}
                        className="p-1.5 rounded-lg hover:bg-sky-50 text-sky-700"
                        title="Message advisor"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <TablePagination
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
