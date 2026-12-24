"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Edit2, ExternalLink, FileCheck2, Users } from "lucide-react";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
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
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  INSTRUCTOR_COURSES_EMPTY_STATE,
  INSTRUCTOR_COURSES_HEADER,
  INSTRUCTOR_COURSES_TABLE_HEADERS,
} from "@/constants/instructor/courses";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && "_id" in val && val._id) {
    return String(val._id);
  }
  return "";
};

const truncateChars = (text: string, maxChars = 25): string => {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars).trimEnd()}...`;
};

interface InstructorCoursesTableProps {
  programs: ProgramItem[];
  enrollments: EnrollmentItem[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  subjectFilter: string;
  onSubjectFilterChange: (value: string) => void;
  subjectOptions: string[];
}

export function InstructorCoursesTable({
  programs,
  enrollments,
  isLoading,
  searchQuery,
  onSearchChange,
  subjectFilter,
  onSubjectFilterChange,
  subjectOptions,
}: InstructorCoursesTableProps) {
  const pagination = usePagination(programs, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || subjectFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={INSTRUCTOR_COURSES_HEADER.searchPlaceholder}
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onSubjectFilterChange("all");
        }}
      >
        <FilterSelect
          label="Subject"
          value={subjectFilter}
          onChange={onSubjectFilterChange}
          options={[
            { value: "all", label: INSTRUCTOR_COURSES_HEADER.allSubjectsLabel },
            ...subjectOptions.map((sub) => ({ value: sub, label: sub })),
          ]}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {INSTRUCTOR_COURSES_TABLE_HEADERS.map((col) => (
                <TableHead
                  key={col.label}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    col.align === "right" ? "text-right" : ""
                  }`}
                >
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              Array.from({ length: 2 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-48" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-24 rounded-md" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-12" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-12" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-24 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : programs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={INSTRUCTOR_COURSES_TABLE_HEADERS.length}
                  className="py-12 text-center"
                >
                  <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                    <BookOpen className="w-8 h-8 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">
                      {INSTRUCTOR_COURSES_EMPTY_STATE.title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {INSTRUCTOR_COURSES_EMPTY_STATE.description}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((prog) => {
                const subj = prog.subject || prog.curriculum || "General";
                const grades = prog.gradeLevel || prog.level || "All Levels";
                const modulesCount = prog.syllabus?.length || 0;
                const completedModules = (prog.syllabus || []).filter(
                  (m) => m.status === "completed"
                ).length;
                const progressPct =
                  modulesCount > 0
                    ? Math.round((completedModules / modulesCount) * 100)
                    : prog.progress ?? 0;
                const enrolledCount = enrollments.filter(
                  (e) =>
                    extractId(e.programId) === prog._id ||
                    e.programTitle?.toLowerCase() === prog.title.toLowerCase()
                ).length;

                return (
                  <TableRow
                    key={prog._id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 text-sm truncate">
                            {prog.title}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs">
                            {truncateChars(
                              prog.headline ||
                                prog.description ||
                                "Course pathway",
                              25
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className="font-semibold text-emerald-800 bg-emerald-50 border-emerald-200/70 text-[11px]"
                      >
                        {subj}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{enrolledCount}</span>
                      </span>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 font-semibold text-slate-700">
                      {grades}
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <div className="w-32 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-slate-700">
                            {completedModules}/{modulesCount}
                          </span>
                          <span className="font-mono text-sky-700 font-bold">
                            {progressPct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              progressPct === 100
                                ? "bg-emerald-500"
                                : "bg-sky-500"
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/programs/${prog._id}`}
                          target="_blank"
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
                          title="Open Public Page"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link
                          href="/instructor/assignments"
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-[#0A5C4C] transition-colors"
                          title="Classwork & Assignments"
                        >
                          <FileCheck2 className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/instructor/courses/${prog._id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Syllabus</span>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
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
  );
}
