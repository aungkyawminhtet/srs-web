"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Edit2, Users, FileCheck2 } from "lucide-react";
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
import { useInstructorScope } from "@/hooks/useInstructorScope";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

const truncateChars = (text: string, maxChars = 25): string => {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars).trimEnd()}...`;
};

export default function InstructorCoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const { myPrograms, myEnrollments, isLoading } = useInstructorScope();

  const subjectOptions = useMemo(() => {
    const subs = myPrograms
      .map((p) => p.subject || p.curriculum)
      .filter((s): s is string => Boolean(s));
    return Array.from(new Set(subs));
  }, [myPrograms]);

  const filtered = useMemo(() => {
    return myPrograms.filter((p) => {
      const subj = p.subject || p.curriculum || "General";
      if (subjectFilter !== "all" && subj !== subjectFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          subj.toLowerCase().includes(q) ||
          (p.gradeLevel || p.level || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myPrograms, subjectFilter, searchQuery]);

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || subjectFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            My Courses
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Programs connected to your instructor profile.
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {myPrograms.length} {myPrograms.length === 1 ? "course" : "courses"}
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search title, subject, grade..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setSubjectFilter("all");
          }}
        >
          <FilterSelect
            label="Subject"
            value={subjectFilter}
            onChange={setSubjectFilter}
            options={[
              { value: "all", label: "All Subjects" },
              ...subjectOptions.map((sub) => ({ value: sub, label: sub })),
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Course
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Subject
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Students
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Grades
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Modules
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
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
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <BookOpen className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">
                        No courses assigned yet
                      </p>
                      <p className="text-xs text-slate-400">
                        Courses connected to your instructor account by Admin
                        will appear here.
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
                    (m) => m.status === "completed",
                  ).length;
                  const progressPct =
                    modulesCount > 0
                      ? Math.round((completedModules / modulesCount) * 100)
                      : prog.progress ?? 0;
                  const enrolledCount = myEnrollments.filter(
                    (e) =>
                      extractId(e.programId) === prog._id ||
                      e.programTitle?.toLowerCase() ===
                        prog.title.toLowerCase(),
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
                                prog.headline || prog.description || "Course pathway",
                                25,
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
                                progressPct === 100 ? "bg-emerald-500" : "bg-sky-500"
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
    </div>
  );
}
