"use client";

import React, { useMemo, useState } from "react";
import { Download, Eye, X } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

interface LearnerAttendanceItem {
  id: string;
  name: string;
  program: string;
  tutor: string;
  attendance: string;
  practice: string;
  report: "Shared" | "Due soon" | "Overdue";
  note: string;
}

const LEARNERS: LearnerAttendanceItem[] = [
  {
    id: "L-1",
    name: "Emma Thant",
    program: "Algebra I",
    tutor: "Lin Chen",
    attendance: "8 / 8 (100%)",
    practice: "78% · ↑ 14 pts",
    report: "Shared",
    note: "Emma is explaining her steps more clearly. Next focus: translating word problems into equations.",
  },
  {
    id: "L-2",
    name: "Noah Thant",
    program: "Science explorers",
    tutor: "Thiri Aung",
    attendance: "4 / 4 (100%)",
    practice: "82% · ↑ 8 pts",
    report: "Due soon",
    note: "Great curiosity during water and materials experiment. Completed journal entry on time.",
  },
  {
    id: "L-3",
    name: "Liam Patel",
    program: "Math foundations",
    tutor: "Priya Shah",
    attendance: "7 / 8 (88%)",
    practice: "74% · ↑ 6 pts",
    report: "Overdue",
    note: "Steady progress on fraction operations; monthly summary pending tutor submission.",
  },
];

export default function AdminAttendancePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [reportFilter, setReportFilter] = useState("all");
  const [viewingLearner, setViewingLearner] =
    useState<LearnerAttendanceItem | null>(null);

  const filteredLearners = useMemo(() => {
    return LEARNERS.filter((item) => {
      if (programFilter !== "all" && item.program !== programFilter)
        return false;
      if (reportFilter !== "all" && item.report !== reportFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.program.toLowerCase().includes(q) ||
          item.tutor.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, programFilter, reportFilter]);

  const pagination = usePagination(filteredLearners, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    programFilter !== "all" ||
    reportFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Attendance &amp; progress
        </h1>
        <button
          type="button"
          className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>Export</span>
        </button>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Attendance (30d)
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0A5C4C] mt-1 font-display">
            96%
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Lesson notes complete
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            92%
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Reports shared
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            {LEARNERS.filter((l) => l.report === "Shared").length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Reports overdue
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-700 mt-1 font-display">
            {LEARNERS.filter((l) => l.report === "Overdue").length}
          </div>
        </div>
      </div>

      {/* Full-Width Learner Oversight Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search student, program, tutor..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setProgramFilter("all");
            setReportFilter("all");
          }}
        >
          <FilterSelect
            label="Program"
            value={programFilter}
            onChange={setProgramFilter}
            options={[
              { value: "all", label: "All Programs" },
              { value: "Algebra I", label: "Algebra I" },
              { value: "Science explorers", label: "Science explorers" },
              { value: "Math foundations", label: "Math foundations" },
            ]}
          />
          <FilterSelect
            label="Report"
            value={reportFilter}
            onChange={setReportFilter}
            options={[
              { value: "all", label: "All" },
              { value: "Shared", label: "Shared" },
              { value: "Due soon", label: "Due soon" },
              { value: "Overdue", label: "Overdue" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Student
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Program &amp; Tutor
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Attendance
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Practice Trend
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Report
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-700">
              {pagination.pageItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-10 text-center text-slate-400"
                  >
                    No learners match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/80">
                    <TableCell className="py-3.5 px-4 font-bold text-[#0B1E2B]">
                      {item.name}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700">
                      <span className="font-semibold">{item.program}</span>
                      <span className="text-slate-400"> · {item.tutor}</span>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 font-semibold text-slate-800">
                      {item.attendance}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-[#0A5C4C] font-semibold">
                      {item.practice}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="secondary"
                        className={`border-none font-semibold text-[11px] ${
                          item.report === "Shared"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.report === "Overdue"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.report}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setViewingLearner(item)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                        title="View Progress Note"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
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

      {/* Learner Progress Modal */}
      {viewingLearner && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setViewingLearner(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black text-[#0B1E2B] font-display">
              {viewingLearner.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {viewingLearner.program} · Tutor: {viewingLearner.tutor}
            </p>
            <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Attendance
                </span>
                <span className="font-bold text-slate-900 mt-0.5 block">
                  {viewingLearner.attendance}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Practice Trend
                </span>
                <span className="font-bold text-[#0A5C4C] mt-0.5 block">
                  {viewingLearner.practice}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mt-3 leading-relaxed">
              {viewingLearner.note}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingLearner(null)}
                className="px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
