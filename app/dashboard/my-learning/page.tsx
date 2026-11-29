"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Plus,
  Search,
  Eye,
  MessageSquare,
  X,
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
import { useMyEnrollmentsQuery, useProgramsQuery } from "@/hooks/api";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

export default function MyLearningPage() {
  const { data: enrollments, isLoading } = useMyEnrollmentsQuery();
  const { data: programs } = useProgramsQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEnrollment, setSelectedEnrollment] = useState<EnrollmentItem | null>(null);

  const enrolledList = enrollments ?? [];
  const programList = programs ?? [];

  const getLinkedProgram = (enr: EnrollmentItem): ProgramItem | undefined => {
    const progId =
      typeof enr.programId === "object" ? enr.programId?._id : enr.programId;
    return programList.find(
      (p) => p._id === progId || p.title === enr.programTitle
    );
  };

  const filtered = enrolledList.filter((enr) => {
    if (statusFilter !== "all" && enr.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (enr.programTitle || "").toLowerCase().includes(q) ||
      (enr.advisorName || "").toLowerCase().includes(q)
    );
  });

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";
  const activeProgram = selectedEnrollment ? getLinkedProgram(selectedEnrollment) : undefined;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          My learning
        </h1>

        <Link
          href="/dashboard/enrollment"
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Enroll Course</span>
        </Link>
      </div>

      {/* Enrolled Courses Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search course or advisor..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "approved", label: "Approved" },
              { value: "pending", label: "Pending" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </TableToolbar>

        <Table className="text-xs">
          <TableHeader className="bg-slate-50/75">
            <TableRow>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">Program</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Subject</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Advisor</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Progress</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Status</TableHead>
              <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="py-4 px-4"><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-3 w-24 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-4 text-right"><Skeleton className="h-7 w-20 ml-auto rounded-lg" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                  <GraduationCap className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                  <div>No enrolled courses found.</div>
                  <Link
                    href="/dashboard/enrollment"
                    className="inline-block mt-2 text-xs font-bold text-[#0A5C4C] hover:underline"
                  >
                    Enroll in a program →
                  </Link>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((enr) => {
                const prog = getLinkedProgram(enr);
                const pct = Number((enr as any).progress ?? enr.progressPercent ?? 0);
                return (
                  <TableRow key={enr._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-4 px-4 font-bold text-slate-900">
                      {enr.programTitle}
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-600">
                      {prog?.subject || prog?.category || "General"}
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-700 font-medium">
                      {enr.advisorName || prog?.tutorName || "Assigned Advisor"}
                    </TableCell>
                    <TableCell className="py-4 px-3">
                      <div className="flex items-center gap-2 min-w-[110px]">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0A5C4C] rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-700 w-8">{pct}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 px-3">
                      <Badge
                        variant="outline"
                        className={
                          enr.status === "approved"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                            : enr.status === "rejected"
                            ? "bg-rose-50 text-rose-700 border-rose-200 capitalize"
                            : "bg-amber-50 text-amber-800 border-amber-200 capitalize"
                        }
                      >
                        {enr.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedEnrollment(enr)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                          title="Course details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <Link
                          href={`/dashboard/messages?advisor=${encodeURIComponent(
                            enr.advisorName || prog?.tutorName || ""
                          )}`}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 text-[#0A5C4C]"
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

      {/* Clean Course Details Modal */}
      {selectedEnrollment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setSelectedEnrollment(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1.5 pr-8">
              <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200">
                {activeProgram?.subject || "Enrolled Program"}
              </Badge>
              <h2 className="text-xl sm:text-2xl font-black text-[#0B1E2B] font-display">
                {selectedEnrollment.programTitle}
              </h2>
              {activeProgram?.description && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {activeProgram.description}
                </p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
              <div>
                <div className="text-slate-400">Course Advisor</div>
                <div className="font-bold text-slate-900 text-sm">
                  {selectedEnrollment.advisorName || activeProgram?.tutorName || "Assigned Advisor"}
                </div>
              </div>
              <Link
                href={`/dashboard/messages?advisor=${encodeURIComponent(
                  selectedEnrollment.advisorName || activeProgram?.tutorName || ""
                )}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] text-white font-bold"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat</span>
              </Link>
            </div>

            {activeProgram?.syllabus && activeProgram.syllabus.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Syllabus ({activeProgram.syllabus.length} Modules)
                </h3>
                <div className="space-y-2">
                  {activeProgram.syllabus.map((mod, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 text-xs"
                    >
                      <div className="font-bold text-slate-900">
                        Module {mod.moduleNumber || idx + 1}: {mod.title}
                      </div>
                      {(mod.description || mod.desc) && (
                        <div className="text-slate-500 mt-0.5">
                          {mod.description || mod.desc}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
