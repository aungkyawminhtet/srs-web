"use client";

import React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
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
import type { ActivityLogItem } from "@/lib/api/types";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  ACTIVITY_CATEGORY_OPTIONS,
  ACTIVITY_RESULT_OPTIONS,
  ACTIVITY_TABLE_HEADERS,
  getActivityResultBadgeClass,
} from "@/constants/admin/activity";

interface ActivityTableProps {
  isLoading: boolean;
  items: ActivityLogItem[];
  filteredCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  resultFilter: string;
  onResultFilterChange: (value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ActivityTable({
  isLoading,
  items,
  filteredCount,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  resultFilter,
  onResultFilterChange,
  hasActiveFilters,
  onResetFilters,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: ActivityTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search event, record, actor..."
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Category"
          value={categoryFilter}
          onChange={onCategoryFilterChange}
          options={ACTIVITY_CATEGORY_OPTIONS}
        />
        <FilterSelect
          label="Result"
          value={resultFilter}
          onChange={onResultFilterChange}
          options={ACTIVITY_RESULT_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {ACTIVITY_TABLE_HEADERS.map((header) => (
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
            ) : filteredCount === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={ACTIVITY_TABLE_HEADERS.length}
                  className="py-12 text-center text-slate-400"
                >
                  No activity recorded yet. Changes to roles, payments,
                  consultations, programs, subjects, tutors, and schedules
                  appear here automatically.
                </TableCell>
              </TableRow>
            ) : (
              items.map((evt) => (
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
                    <Link
                      href={`/admin/activity/${evt._id}`}
                      className="font-bold text-slate-900 hover:text-sky-700 hover:underline block"
                    >
                      {evt.event}
                    </Link>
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
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getActivityResultBadgeClass(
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
