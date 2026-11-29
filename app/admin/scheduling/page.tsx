"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Calendar } from "lucide-react";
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
import { useSchedulesQuery } from "@/hooks/api";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

interface SchedulingRequest {
  id: string;
  student: string;
  program: string;
  tutor: string;
  note: string;
  currentTime: string;
  localTime: string;
  status: "Awaiting tutor" | "Conflict" | "Resolved";
  action: string;
}

const REQUESTS: SchedulingRequest[] = [
  {
    id: "REQ-01",
    student: "Noah Thant",
    program: "Science explorers",
    tutor: "Thiri Aung",
    note: "Guardian May requested a later Friday lesson",
    currentTime: "Nov 6 · 6:00 PM ET",
    localTime: "Nov 6 · 6:00 PM ET",
    status: "Awaiting tutor",
    action: "Ask Thiri about 7 PM",
  },
  {
    id: "REQ-02",
    student: "Oliver Kim",
    program: "Creative computing",
    tutor: "Alex Rivera",
    note: "Proposed Nov 7 · Tutor outside availability",
    currentTime: "Nov 7 · 2:00 PM ET",
    localTime: "Nov 7 · 11:00 AM PT",
    status: "Conflict",
    action: "Choose available slot",
  },
];

export default function AdminSchedulingPage() {
  const { data: schedules } = useSchedulesQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tutorFilter, setTutorFilter] = useState("all");
  const [requests, setRequests] = useState<SchedulingRequest[]>(REQUESTS);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (tutorFilter !== "all" && req.tutor !== tutorFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          req.student.toLowerCase().includes(q) ||
          req.program.toLowerCase().includes(q) ||
          req.tutor.toLowerCase().includes(q) ||
          req.note.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [requests, statusFilter, tutorFilter, searchQuery]);

  const pagination = usePagination(filteredRequests, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all" || tutorFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Scheduling
        </h1>
        <Link
          href="/admin/lessons"
          className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Lesson</span>
        </Link>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Scheduled lessons
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            {schedules?.length ?? 0}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Change requests
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            {requests.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Conflicts
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-700 mt-1 font-display">
            {requests.filter((r) => r.status === "Conflict").length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Awaiting tutor
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700 mt-1 font-display">
            {requests.filter((r) => r.status === "Awaiting tutor").length}
          </div>
        </div>
      </div>

      {/* Requests & scheduling exceptions table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1E2B]">
            Requests &amp; scheduling exceptions
          </h2>
        </div>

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
            setStatusFilter("all");
            setTutorFilter("all");
          }}
        >
          <FilterSelect
            label="Tutor"
            value={tutorFilter}
            onChange={setTutorFilter}
            options={[
              { value: "all", label: "All Tutors" },
              { value: "Thiri Aung", label: "Thiri Aung" },
              { value: "Alex Rivera", label: "Alex Rivera" },
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "Awaiting tutor", label: "Awaiting tutor" },
              { value: "Conflict", label: "Conflict" },
              { value: "Resolved", label: "Resolved" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Lesson / Request</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Tutor</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Current Time</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Family Local Time</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Status</TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Next Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {pagination.pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Calendar className="w-7 h-7 text-slate-300" />
                      <span>No scheduling requests match your filters.</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((req) => (
                  <TableRow key={req.id} className="hover:bg-slate-50/80">
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-[#0B1E2B]">
                        {req.student} · {req.program}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{req.note}</div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700 font-medium">{req.tutor}</TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700 font-medium">{req.currentTime}</TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600">{req.localTime}</TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        className={`border-none text-[11px] font-semibold ${
                          req.status === "Conflict"
                            ? "bg-rose-100 text-rose-800 hover:bg-rose-100"
                            : req.status === "Resolved"
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
                            : "bg-amber-100 text-amber-800 hover:bg-amber-100"
                        }`}
                      >
                        {req.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      {req.status === "Resolved" ? (
                        <span className="text-slate-400 font-medium">Completed</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setRequests((prev) =>
                              prev.map((r) =>
                                r.id === req.id ? { ...r, status: "Resolved" } : r
                              )
                            )
                          }
                          className="font-semibold text-[#0A5C4C] hover:underline cursor-pointer"
                        >
                          {req.action}
                        </button>
                      )}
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
    </div>
  );
}
