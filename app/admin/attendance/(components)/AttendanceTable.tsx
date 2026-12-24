"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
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
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  ATTENDANCE_REPORT_FILTER_OPTIONS,
  ATTENDANCE_STATUS_FILTER_OPTIONS,
  ATTENDANCE_TABLE_HEADERS,
  getAttendanceReportBadgeClass,
  type LearnerAttendanceRow,
} from "@/constants/admin/attendance";

interface AttendanceTableProps {
  isLoading: boolean;
  items: LearnerAttendanceRow[];
  programOptions: Array<{ value: string; label: string }>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  programFilter: string;
  onProgramFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  reportFilter: string;
  onReportFilterChange: (value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onQuickView: (item: LearnerAttendanceRow) => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function AttendanceTable({
  isLoading,
  items,
  programOptions,
  searchQuery,
  onSearchChange,
  programFilter,
  onProgramFilterChange,
  statusFilter,
  onStatusFilterChange,
  reportFilter,
  onReportFilterChange,
  hasActiveFilters,
  onResetFilters,
  onQuickView,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: AttendanceTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search student, program, tutor..."
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Program"
          value={programFilter}
          onChange={onProgramFilterChange}
          options={programOptions}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={ATTENDANCE_STATUS_FILTER_OPTIONS}
        />
        <FilterSelect
          label="Report"
          value={reportFilter}
          onChange={onReportFilterChange}
          options={ATTENDANCE_REPORT_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {ATTENDANCE_TABLE_HEADERS.map((header) => (
                <TableHead
                  key={header.key}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    header.align === "right" ? "text-right" : ""
                  }`}
                >
                  {header.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-40" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-44" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-36" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-14 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={ATTENDANCE_TABLE_HEADERS.length}
                  className="py-10 text-center text-slate-400"
                >
                  No learners match your filters.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item._id} className="hover:bg-slate-50/70">
                  <TableCell className="py-3.5 px-4">
                    <Link
                      href={`/admin/attendance/${item._id}`}
                      className="font-bold text-[#0B1E2B] hover:text-[#0A5C4C] hover:underline"
                    >
                      {item.name}
                    </Link>
                    {item.email && (
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {item.email}
                      </div>
                    )}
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
                      className={`border-none font-semibold text-[11px] ${getAttendanceReportBadgeClass(
                        item.report
                      )}`}
                    >
                      {item.report}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onQuickView(item)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                        title="Quick Progress Note"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <Link
                        href={`/admin/attendance/${item._id}`}
                        className="p-1.5 hover:bg-[#EAF5F2] rounded-lg text-[#0A5C4C] transition-colors"
                        title="View Attendance Detail"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        page={page}
        pageSize={pageSize}
        total={total}
        totalPages={totalPages}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
