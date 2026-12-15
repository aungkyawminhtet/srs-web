"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useActivitiesQuery } from "@/hooks/api";
import type { ActivityLogItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

function getResultBadgeClass(result: ActivityLogItem["result"]): string {
  switch (result) {
    case "Approved":
    case "Completed":
    case "Created":
    case "Updated":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Rejected":
    case "Deleted":
      return "bg-rose-100 text-rose-800 border-rose-200";
    default:
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}

export default function AdminActivityHistoryPage() {
  const { data: activities, isLoading } = useActivitiesQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [resultFilter, setResultFilter] = useState("all");
  const [viewingEvent, setViewingEvent] = useState<ActivityLogItem | null>(null);

  const items = activities ?? [];

  const filteredEvents = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (resultFilter !== "all" && item.result !== resultFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.event.toLowerCase().includes(q) ||
          item.record.toLowerCase().includes(q) ||
          item.actorName.toLowerCase().includes(q) ||
          item.eventCode.toLowerCase().includes(q) ||
          item.details.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, searchQuery, categoryFilter, resultFilter]);

  const pagination = usePagination(filteredEvents, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== "all" ||
    resultFilter !== "all";

  const handleExportCsv = () => {
    if (filteredEvents.length === 0) return;
    const headers = ["Event Code", "Time", "Event", "Record", "Actor", "Role", "Category", "Result", "Details"];
    const rows = filteredEvents.map((e) => [
      e.eventCode,
      new Date(e.createdAt).toLocaleString(),
      e.event,
      e.record,
      e.actorName,
      e.actorRole,
      e.category,
      e.result,
      e.details,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Activity history
        </h1>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredEvents.length === 0}
          className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>Export Log</span>
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Events
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {items.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Approvals &amp; Updates
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {
              items.filter((e) =>
                ["Approved", "Completed", "Created", "Updated"].includes(e.result)
              ).length
            }
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Rejected / Deleted
          </div>
          <div className="text-2xl font-black text-rose-700 mt-1 font-display">
            {
              items.filter((e) => ["Rejected", "Deleted"].includes(e.result))
                .length
            }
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
              placeholder="Search event, record, actor..."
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
              { value: "Role", label: "Role" },
              { value: "Payment", label: "Payment" },
              { value: "Consultation", label: "Consultation" },
              { value: "User", label: "User" },
              { value: "Program", label: "Program" },
              { value: "Subject", label: "Subject" },
              { value: "Tutor", label: "Tutor" },
              { value: "Schedule", label: "Schedule" },
            ]}
          />
          <FilterSelect
            label="Result"
            value={resultFilter}
            onChange={setResultFilter}
            options={[
              { value: "all", label: "All" },
              { value: "Approved", label: "Approved" },
              { value: "Completed", label: "Completed" },
              { value: "Created", label: "Created" },
              { value: "Updated", label: "Updated" },
              { value: "Pending", label: "Pending" },
              { value: "Rejected", label: "Rejected" },
              { value: "Deleted", label: "Deleted" },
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
                  Event
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Record
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Actor
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Category
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Result
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-28" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-40 mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Skeleton className="h-7 w-8 ml-auto rounded-lg" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredEvents.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-12 text-center text-slate-400"
                  >
                    No activity recorded yet. Changes to roles, payments, consultations, programs, subjects, tutors, and schedules appear here automatically.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((evt) => (
                  <TableRow
                    key={evt._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <TableCell className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(evt.createdAt).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{evt.event}</div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {evt.eventCode}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 font-semibold text-slate-700">
                      {evt.record}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {evt.actorName}
                      </div>
                      <div className="text-[11px] text-slate-400 capitalize">
                        {evt.actorRole.replace("_", " ")}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border-slate-200"
                      >
                        {evt.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getResultBadgeClass(
                          evt.result
                        )}`}
                      >
                        {evt.result}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/activity/${evt._id}`}
                        className="inline-flex p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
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

      {/* View Event Modal */}
      {viewingEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setViewingEvent(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 pr-8">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold text-slate-400">
                  {viewingEvent.eventCode}
                </span>
                <Badge
                  variant="outline"
                  className={`px-2 py-0 rounded-full text-[10px] font-bold ${getResultBadgeClass(
                    viewingEvent.result
                  )}`}
                >
                  {viewingEvent.result}
                </Badge>
              </div>
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                {viewingEvent.event}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Actor
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {viewingEvent.actorName}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Category
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {viewingEvent.category}
                </div>
              </div>
              <div className="col-span-2 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Record
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {viewingEvent.record}
                </div>
              </div>
              <div className="col-span-2 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Time
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {new Date(viewingEvent.createdAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Details
              </div>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                {viewingEvent.details || "No additional details recorded."}
              </p>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setViewingEvent(null)}
                className="px-4 py-2 bg-[#0B1E2B] text-white text-xs font-bold rounded-xl cursor-pointer"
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
