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

interface AuditEventItem {
  id: string;
  time: string;
  event: string;
  record: string;
  actor: string;
  category: "Permissions" | "Scheduling" | "Billing" | "Content";
  result: "Updated" | "Delivered" | "Blocked" | "Pending";
  details: string;
}

const AUDIT_EVENTS: AuditEventItem[] = [
  {
    id: "EVT-281105-031",
    time: "Nov 5 · 3:15 PM",
    event: "Staff permission scope changed",
    record: "Sofia Diaz · Coordinator",
    actor: "Jamie Lee",
    category: "Permissions",
    result: "Updated",
    details:
      "Granted Families & Lessons management access for November onboarding.",
  },
  {
    id: "EVT-281105-028",
    time: "Nov 5 · 3:05 PM",
    event: "Lesson scheduling overlap prevented",
    record: "Wei Zhang · Algebra I",
    actor: "Sofia Diaz",
    category: "Scheduling",
    result: "Blocked",
    details:
      "Validation prevented tutor buffer overlap on Thursday 5:30 PM slot.",
  },
  {
    id: "EVT-281105-024",
    time: "Nov 5 · 2:45 PM",
    event: "Lesson notes shared with guardian",
    record: "Emma Thant · Algebra I",
    actor: "Lin Chen",
    category: "Content",
    result: "Delivered",
    details:
      "Session progress and practice summary delivered to guardian portal.",
  },
  {
    id: "EVT-281105-020",
    time: "Nov 5 · 2:30 PM",
    event: "Enrollment payment submitted",
    record: "INV-26011 · Algebra I",
    actor: "Morgan Reed",
    category: "Billing",
    result: "Pending",
    details:
      "Payment receipt uploaded and queued for administrator verification.",
  },
];

export default function AdminActivityHistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [resultFilter, setResultFilter] = useState("all");
  const [viewingEvent, setViewingEvent] = useState<AuditEventItem | null>(null);

  const filteredEvents = useMemo(() => {
    return AUDIT_EVENTS.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter)
        return false;
      if (resultFilter !== "all" && item.result !== resultFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.event.toLowerCase().includes(q) ||
          item.record.toLowerCase().includes(q) ||
          item.actor.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, categoryFilter, resultFilter]);

  const pagination = usePagination(filteredEvents, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== "all" ||
    resultFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Activity history
        </h1>
        <button
          type="button"
          className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>Export Log</span>
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Audit Events
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {AUDIT_EVENTS.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Completed Changes
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {
              AUDIT_EVENTS.filter(
                (e) => e.result === "Updated" || e.result === "Delivered",
              ).length
            }
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Blocked Actions
          </div>
          <div className="text-2xl font-black text-rose-700 mt-1 font-display">
            {AUDIT_EVENTS.filter((e) => e.result === "Blocked").length}
          </div>
        </div>
      </div>

      {/* Full-Width Audit Events Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search event, actor, record..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setCategoryFilter("all");
            setResultFilter("all");
          }}
        >
          <FilterSelect
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "all", label: "All Categories" },
              { value: "Permissions", label: "Permissions" },
              { value: "Scheduling", label: "Scheduling" },
              { value: "Billing", label: "Billing" },
              { value: "Content", label: "Content" },
            ]}
          />
          <FilterSelect
            label="Result"
            value={resultFilter}
            onChange={setResultFilter}
            options={[
              { value: "all", label: "All" },
              { value: "Updated", label: "Updated" },
              { value: "Delivered", label: "Delivered" },
              { value: "Pending", label: "Pending" },
              { value: "Blocked", label: "Blocked" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Time
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Event &amp; Record
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Category
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Actor
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Result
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
                    No audit events match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/80">
                    <TableCell className="py-3.5 px-4 text-slate-500 font-medium whitespace-nowrap">
                      {item.time}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-[#0B1E2B]">
                        {item.event}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {item.id} · {item.record}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {item.category}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700 font-medium">
                      {item.actor}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="secondary"
                        className={`border-none font-semibold text-[11px] ${
                          item.result === "Updated" ||
                          item.result === "Delivered"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.result === "Blocked"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.result}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setViewingEvent(item)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                        title="Inspect Event"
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

      {/* Inspect Modal */}
      {viewingEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setViewingEvent(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-[11px] font-mono text-slate-400">
              {viewingEvent.id} · {viewingEvent.time}
            </div>
            <h3 className="text-lg font-black text-[#0B1E2B] font-display mt-0.5">
              {viewingEvent.event}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Actor: {viewingEvent.actor} · Record: {viewingEvent.record}
            </p>
            <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mt-4 leading-relaxed">
              {viewingEvent.details}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingEvent(null)}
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
