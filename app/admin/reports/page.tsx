"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Download } from "lucide-react";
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

const SAVED_REPORTS = [
  {
    id: "RPT-01",
    name: "Weekly lesson delivery",
    sub: "Attendance, cancellations & tutor workload",
    period: "Nov 2–8",
    owner: "Jamie Lee",
    program: "All Programs",
    lastGenerated: "Nov 5 · 3:30 PM ET",
    state: "Ready",
    action: "Download CSV",
  },
  {
    id: "RPT-02",
    name: "November invoice exceptions",
    sub: "Outstanding balance & follow-up owners",
    period: "Nov 1–5",
    owner: "Morgan Reed",
    program: "All Programs",
    lastGenerated: "Nov 5 · 3:35 PM ET",
    state: "Ready",
    action: "View report",
  },
  {
    id: "RPT-03",
    name: "Monthly learner progress",
    sub: "Practice checks & academic mastery summary",
    period: "October 2026",
    owner: "Jamie Lee",
    program: "Algebra I",
    lastGenerated: "Nov 1 · 9:00 AM ET",
    state: "Ready",
    action: "Open summary",
  },
];

export default function AdminReportsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");

  const revenueBars = [
    { month: "Jun", amount: "$12.8k", height: 50 },
    { month: "Jul", amount: "$13.6k", height: 55 },
    { month: "Aug", amount: "$14.2k", height: 60 },
    { month: "Sep", amount: "$16.1k", height: 72 },
    { month: "Oct", amount: "$17.4k", height: 80 },
    { month: "Nov", amount: "$18.4k", height: 92, current: true },
  ];

  const programAttendance = [
    { program: "Algebra I", percent: "98%", score: "98 / 100", width: 98 },
    {
      program: "Math foundations",
      percent: "96%",
      score: "96 / 100",
      width: 96,
    },
    {
      program: "Reading & writing",
      percent: "95%",
      score: "76 / 80",
      width: 95,
    },
    {
      program: "Science explorers",
      percent: "96.7%",
      score: "58 / 60",
      width: 96.7,
    },
    {
      program: "Creative computing",
      percent: "93.3%",
      score: "56 / 60",
      width: 93.3,
    },
  ];

  const filteredReports = useMemo(() => {
    return SAVED_REPORTS.filter((r) => {
      if (programFilter !== "all" && r.program !== programFilter) return false;
      if (ownerFilter !== "all" && r.owner !== ownerFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.sub.toLowerCase().includes(q) ||
          r.owner.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, programFilter, ownerFilter]);

  const pagination = usePagination(filteredReports, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    programFilter !== "all" ||
    ownerFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Reports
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
            Active learners
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            128
          </div>
        </div>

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
            Monthly invoiced
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            $18,420
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Reports on time
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            91%
          </div>
        </div>
      </div>

      {/* Main Grid: Invoiced Revenue Chart + Attendance By Program */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B1E2B]">
              Invoiced revenue
            </h2>
            <Link
              href="/admin/payments"
              className="text-xs font-semibold text-[#0A5C4C] hover:underline flex items-center gap-1"
            >
              <span>View ledger</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          <div className="pt-4 pb-6">
            <div className="flex items-end justify-between gap-3 h-44 border-b border-slate-100 px-4">
              {revenueBars.map((bar, i) => (
                <div
                  key={i}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[11px] font-bold text-slate-700">
                    {bar.amount}
                  </span>
                  <div
                    className={`w-full max-w-[48px] rounded-t-lg transition-all ${
                      bar.current ? "bg-[#0A5C4C]" : "bg-emerald-100"
                    }`}
                    style={{ height: `${bar.height}%` }}
                  />
                  <span className="text-[11px] font-medium text-slate-500 -mb-6">
                    {bar.month}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#0B1E2B]">
            Attendance by program
          </h3>

          <div className="space-y-3.5 pt-1">
            {programAttendance.map((item, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {item.program}
                  </span>
                  <span className="text-slate-600 font-bold">
                    {item.percent} ·{" "}
                    <span className="font-normal text-slate-400">
                      {item.score}
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0A5C4C] rounded-full"
                    style={{ width: `${item.width}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Saved reports & exports */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1E2B]">
            Saved reports &amp; exports
          </h2>
        </div>

        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search report or owner..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setProgramFilter("all");
            setOwnerFilter("all");
          }}
        >
          <FilterSelect
            label="Program"
            value={programFilter}
            onChange={setProgramFilter}
            options={[
              { value: "all", label: "All Programs" },
              { value: "All Programs", label: "General" },
              { value: "Algebra I", label: "Algebra I" },
            ]}
          />
          <FilterSelect
            label="Owner"
            value={ownerFilter}
            onChange={setOwnerFilter}
            options={[
              { value: "all", label: "All Owners" },
              { value: "Jamie Lee", label: "Jamie Lee" },
              { value: "Morgan Reed", label: "Morgan Reed" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Report / Scope
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Period
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Owner
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Last Generated
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  State
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {pagination.pageItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-10 text-center text-slate-400"
                  >
                    No saved reports match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50/70">
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-[#0B1E2B]">{r.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {r.sub}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700 font-medium">
                      {r.period}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {r.owner}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {r.lastGenerated}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-none text-[11px] font-semibold">
                        {r.state}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <span className="font-semibold text-[#0A5C4C] hover:underline cursor-pointer">
                        {r.action}
                      </span>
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
