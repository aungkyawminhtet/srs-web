"use client";

import React from "react";
import Link from "next/link";
import {
  Upload,
  FileCheck2,
  ExternalLink,
  Award,
  Calendar,
  Download,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { AssignmentItem } from "@/lib/api/types";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  ASSIGNMENTS_EMPTY_STATE,
  ASSIGNMENTS_PAGE_HEADER,
  ASSIGNMENT_STATUS_BADGE_CLASSES,
  ASSIGNMENT_STATUS_FILTERS,
  type StudentAssignmentStatus,
} from "@/constants/dashboard/assignments";

export type AssignmentSubmissionEntry = NonNullable<
  AssignmentItem["submissions"]
>[number];

export function resolveStudentSubmission(
  item: AssignmentItem,
  studentEmail: string,
  studentId: string
): AssignmentSubmissionEntry | undefined {
  return (item.submissions || []).find((s) => {
    if (
      studentEmail &&
      s.studentEmail &&
      s.studentEmail.toLowerCase() === studentEmail
    ) {
      return true;
    }
    if (studentId && s.studentId && String(s.studentId) === String(studentId)) {
      return true;
    }
    return false;
  });
}

export function resolveStudentAssignmentStatus(
  item: AssignmentItem,
  studentEmail: string,
  studentId: string
): StudentAssignmentStatus {
  const mySub = resolveStudentSubmission(item, studentEmail, studentId);
  if (mySub?.status === "reviewed") return "graded";
  if (mySub) return "turned_in";
  return "assigned";
}

interface AssignmentsListCardProps {
  assignments: AssignmentItem[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  studentEmail: string;
  studentId: string;
  onQuickSubmit: (item: AssignmentItem) => void;
}

export function AssignmentsListCard({
  assignments,
  isLoading,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  studentEmail,
  studentId,
  onQuickSubmit,
}: AssignmentsListCardProps) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={ASSIGNMENTS_PAGE_HEADER.searchPlaceholder}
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
          options={ASSIGNMENT_STATUS_FILTERS}
        />
      </TableToolbar>

      <div className="p-4 sm:p-5 space-y-3.5">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))
        ) : assignments.length === 0 ? (
          <div className="py-12 text-center space-y-2 text-slate-400">
            <FileCheck2 className="w-8 h-8 mx-auto text-slate-300" />
            <div className="text-sm font-bold text-slate-700">
              {ASSIGNMENTS_EMPTY_STATE.title}
            </div>
            <p className="text-xs text-slate-400">
              {ASSIGNMENTS_EMPTY_STATE.description}
            </p>
            <Link
              href={ASSIGNMENTS_EMPTY_STATE.ctaHref}
              className="inline-block mt-1 text-xs font-bold text-[#0A5C4C] hover:underline"
            >
              {ASSIGNMENTS_EMPTY_STATE.ctaLabel}
            </Link>
          </div>
        ) : (
          assignments.map((item) => {
            const mySub = resolveStudentSubmission(
              item,
              studentEmail,
              studentId
            );
            const myStatus = resolveStudentAssignmentStatus(
              item,
              studentEmail,
              studentId
            );

            return (
              <div
                key={item._id}
                className="rounded-2xl border border-slate-200/90 hover:border-sky-300 bg-slate-50/40 hover:bg-white p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className="bg-sky-50 text-sky-700 border-sky-200 text-[11px] font-bold"
                    >
                      {item.topic || "Homework"}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-600">
                      {item.courseTitle || item.course}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      Due: {item.dueDate}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Award className="w-3 h-3 text-slate-400" />
                      {item.maxPoints ?? 100} pts
                    </span>
                  </div>

                  <Link
                    href={`/dashboard/assignments/${item._id}`}
                    className="block text-base font-extrabold text-[#0B1E2B] hover:text-[#0A5C4C] font-display transition-colors"
                  >
                    {item.title}
                  </Link>

                  {(item.description || item.meta) && (
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {item.description || item.meta}
                    </p>
                  )}

                  {(item.referenceUrl || item.attachmentUrl) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {item.referenceUrl && (
                        <a
                          href={item.referenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-sky-700 hover:bg-sky-50 text-xs font-bold transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Assignment Link</span>
                        </a>
                      )}
                      {item.attachmentUrl && (
                        <a
                          href={item.attachmentUrl}
                          download={item.attachmentName || true}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 text-xs font-bold transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="max-w-[200px] truncate">
                            {item.attachmentName || "Download Material"}
                          </span>
                        </a>
                      )}
                    </div>
                  )}

                  {mySub?.feedback && (
                    <div className="mt-2 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-xs text-emerald-900">
                      <strong>Instructor Feedback:</strong> {mySub.feedback}
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                  <Badge
                    variant="outline"
                    className={ASSIGNMENT_STATUS_BADGE_CLASSES[myStatus]}
                  >
                    {myStatus === "graded"
                      ? `Graded: ${mySub?.score || "Done"}`
                      : myStatus === "turned_in"
                      ? "Turned in"
                      : "Assigned"}
                  </Badge>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/assignments/${item._id}`}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                    >
                      <span>View details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onQuickSubmit(item)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        myStatus === "assigned"
                          ? "bg-[#0A5C4C] hover:bg-[#08483B] text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      {myStatus === "assigned" ? (
                        <Upload className="w-3.5 h-3.5" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {myStatus === "assigned"
                          ? "Turn In Work"
                          : "Re-upload / View"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
