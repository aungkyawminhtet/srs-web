"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
import type { EnrollmentItem } from "@/lib/api/types";
import { canAccessAdminPath } from "@/lib/permissions";
import {
  OVERVIEW_DEFAULT_PAGE_SIZE,
  OVERVIEW_ENROLLMENTS_TABLE_HEADERS,
  OVERVIEW_ENROLLMENT_STATUS_OPTIONS,
  OVERVIEW_LABELS,
} from "@/constants/admin/overview";

interface RecentEnrollmentsSectionProps {
  activeRole: string;
  enrollments: EnrollmentItem[];
  isLoading: boolean;
}

export function RecentEnrollmentsSection({
  activeRole,
  enrollments,
  isLoading,
}: RecentEnrollmentsSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((enr) => {
      if (statusFilter !== "all" && enr.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (enr.studentName || "").toLowerCase().includes(q) ||
          enr.programTitle.toLowerCase().includes(q) ||
          (enr.paymentMethod || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enrollments, searchQuery, statusFilter]);

  const pagination = usePagination(
    filteredEnrollments,
    OVERVIEW_DEFAULT_PAGE_SIZE,
  );
  const recentEnrollments = pagination.pageItems;
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#0B1E2B]">
          {OVERVIEW_LABELS.recentEnrollmentsTitle}
        </h2>
        {canAccessAdminPath(activeRole, "/admin/payments") && (
          <Link
            href="/admin/payments"
            className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
          >
            <span>{OVERVIEW_LABELS.viewAllLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={OVERVIEW_LABELS.searchPlaceholder}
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
          options={OVERVIEW_ENROLLMENT_STATUS_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {OVERVIEW_ENROLLMENTS_TABLE_HEADERS.map((header) => (
                <TableHead
                  key={header}
                  className="py-3 px-4 font-bold text-slate-500"
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-4 w-44" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : recentEnrollments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-10 text-center text-slate-400"
                >
                  {OVERVIEW_LABELS.emptyEnrollmentsText}
                </TableCell>
              </TableRow>
            ) : (
              recentEnrollments.map((enr) => (
                <TableRow key={enr._id} className="hover:bg-slate-50/60">
                  <TableCell className="py-3 px-4 font-bold text-slate-900">
                    {enr.studentName || OVERVIEW_LABELS.fallbackStudentName}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-slate-700">
                    {enr.programTitle}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-slate-600">
                    {enr.paymentMethod}
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Badge
                      variant="outline"
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                        enr.status === "approved"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : enr.status === "rejected"
                            ? "bg-rose-100 text-rose-800 border-rose-200"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                      }`}
                    >
                      {enr.status}
                    </Badge>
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
  );
}
