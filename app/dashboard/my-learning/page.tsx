"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Plus,
  Eye,
  MessageSquare,
  X,
  Award,
  CheckCircle2,
  Clock,
  Circle,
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
import { useMyEnrollmentsQuery, useProgramsQuery, useProfileQuery } from "@/hooks/api";
import type { EnrollmentItem, ProgramItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import { CertificateModal } from "@/components/shared/CertificateModal";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

export default function MyLearningPage() {
  const { data: user } = useProfileQuery();
  const { data: enrollments, isLoading } = useMyEnrollmentsQuery();
  const { data: programs } = useProgramsQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEnrollment, setSelectedEnrollment] = useState<EnrollmentItem | null>(null);
  const [certificateEnrollment, setCertificateEnrollment] = useState<EnrollmentItem | null>(null);

  const enrolledList = enrollments ?? [];
  const programList = programs ?? [];

  const getLinkedProgram = (enr: EnrollmentItem): ProgramItem | undefined => {
    const progId =
      typeof enr.programId === "object" ? enr.programId?._id : enr.programId;
    return programList.find(
      (p) => p._id === progId || p.title === enr.programTitle
    );
  };

  const getEnrollmentProgress = (enr: EnrollmentItem, prog?: ProgramItem) => {
    const syllabus = prog?.syllabus ?? [];
    if (syllabus.length > 0) {
      const completed = syllabus.filter((m) => m.status === "completed").length;
      const pct = Math.round((completed / syllabus.length) * 100);
      return { pct, completed, total: syllabus.length };
    }
    const fallbackPct = Number(enr.progress ?? enr.progressPercent ?? prog?.progress ?? 0);
    return {
      pct: Math.min(100, Math.max(0, fallbackPct)),
      completed: enr.completedLessons ?? 0,
      total: enr.totalLessons ?? 0,
    };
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
                const { pct, completed, total } = getEnrollmentProgress(enr, prog);
                const hasCertificate =
                  pct === 100 &&
                  (enr.status === "approved" ||
                    enr.status === "completed" ||
                    Boolean(enr.certificateCode));
                return (
                  <TableRow key={enr._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-4 px-4 font-bold text-slate-900">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{enr.programTitle}</span>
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
                        {pct === 100 && enr.status === "approved" ? "Completed" : enr.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {hasCertificate && (
                          <button
                            type="button"
                            onClick={() => setCertificateEnrollment(enr)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-bold cursor-pointer transition-colors"
                            title="View Certificate of Completion"
                          >
                            <Award className="w-3.5 h-3.5 text-amber-600" />
                            <span>Certificate</span>
                          </button>
                        )}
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

            {(() => {
              const { pct, completed, total } = getEnrollmentProgress(
                selectedEnrollment,
                activeProgram
              );
              const unlocked =
                pct === 100 &&
                (selectedEnrollment.status === "approved" ||
                  selectedEnrollment.status === "completed" ||
                  Boolean(selectedEnrollment.certificateCode));
              return (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">Program Progress</span>
                      <span className="font-black font-mono text-sky-700">
                        {pct}%{total > 0 ? ` (${completed}/${total} modules)` : ""}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pct === 100 ? "bg-emerald-500" : "bg-sky-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {unlocked && (
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-sky-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                          <Award className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-900">
                            Certificate of Completion Earned!
                          </div>
                          <div className="text-[11px] text-slate-600">
                            You completed all syllabus modules for this program.
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedEnrollment;
                          setSelectedEnrollment(null);
                          setCertificateEnrollment(target);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>View Certificate</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}

            {activeProgram?.syllabus && activeProgram.syllabus.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Syllabus ({activeProgram.syllabus.length} Modules)
                </h3>
                <div className="space-y-2">
                  {activeProgram.syllabus.map((mod, idx) => {
                    const st = mod.status || "pending";
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 text-xs flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900">
                            Module {mod.moduleNumber || idx + 1}: {mod.title}
                          </div>
                          {(mod.description || mod.desc) && (
                            <div className="text-slate-500 mt-0.5">
                              {mod.description || mod.desc}
                            </div>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${
                            st === "completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : st === "in_progress"
                              ? "bg-sky-50 text-sky-700 border-sky-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {st === "completed" && <CheckCircle2 className="w-3 h-3" />}
                          {st === "in_progress" && <Clock className="w-3 h-3" />}
                          {st === "pending" && <Circle className="w-2.5 h-2.5" />}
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
              </div>
            )}
          </div>
        </div>
      )}

      {/* Printable Certificate of Completion Modal */}
      {certificateEnrollment && (() => {
        const certProg = getLinkedProgram(certificateEnrollment);
        return (
          <CertificateModal
            open={true}
            onClose={() => setCertificateEnrollment(null)}
            studentName={
              certificateEnrollment.studentName || user?.name || "Student"
            }
            programTitle={certificateEnrollment.programTitle}
            advisorName={
              certificateEnrollment.advisorName ||
              certProg?.tutorName ||
              "Academic Faculty"
            }
            subject={certProg?.subject || certProg?.category}
            modulesCount={
              certProg?.syllabus?.length || certificateEnrollment.totalLessons
            }
            certificateCode={certificateEnrollment.certificateCode}
            issuedAt={certificateEnrollment.certificateIssuedAt}
          />
        );
      })()}
    </div>
  );
}
