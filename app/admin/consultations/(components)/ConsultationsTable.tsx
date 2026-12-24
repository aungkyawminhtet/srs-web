"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Eye, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  FilterSelect,
  SearchInput,
  TableToolbar,
} from "@/components/shared/TableToolbar";
import type { ConsultationItem } from "@/lib/api/types";
import {
  CONSULTATION_LABELS,
  CONSULTATION_STATUS_OPTIONS,
  CONSULTATION_TABLE_HEADERS,
} from "@/constants/admin/consultations";

interface ConsultationsTableProps {
  isLoading: boolean;
  items: ConsultationItem[];
  filteredCount: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedStatus: string;
  onStatusChange: (val: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onToggleStatus: (item: ConsultationItem) => void;
  onDeleteRequest: (item: ConsultationItem) => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function ConsultationsTable({
  isLoading,
  items,
  filteredCount,
  searchQuery,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  hasActiveFilters,
  onResetFilters,
  onToggleStatus,
  onDeleteRequest,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: ConsultationsTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={CONSULTATION_LABELS.searchPlaceholder}
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Status"
          value={selectedStatus}
          onChange={onStatusChange}
          options={CONSULTATION_STATUS_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {CONSULTATION_TABLE_HEADERS.map((col) => (
                <TableHead
                  key={col.key}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    col.align === "right" ? "text-right" : ""
                  }`}
                >
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-20" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-28 mb-1" />
                    <Skeleton className="h-3 w-36" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-36" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredCount === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={CONSULTATION_TABLE_HEADERS.length}
                  className="py-12 text-center text-slate-400"
                >
                  {CONSULTATION_LABELS.emptyState}
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow
                  key={item._id}
                  className={`hover:bg-slate-50/70 transition-colors ${
                    !item.isRead ? "bg-[#EAF5F2]/35" : ""
                  }`}
                >
                  <TableCell className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      {!item.isRead && (
                        <span
                          className="w-2 h-2 rounded-full bg-[#0A5C4C] shrink-0"
                          title="Unread request"
                        />
                      )}
                      <div>
                        <Link
                          href={`/admin/consultations/${item._id}`}
                          className="font-bold text-slate-900 hover:text-[#0A5C4C] hover:underline"
                        >
                          {item.fullName}
                        </Link>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {item.requestCode}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    <div className="font-semibold text-slate-700">
                      {item.phone}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.email}
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    <div className="font-bold text-slate-800">
                      {item.programTitle}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.grade}
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4 text-slate-600">
                    <div className="font-semibold text-slate-700">
                      {item.preferredDate}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.preferredTime}
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    <Badge
                      variant="outline"
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                        item.status === "complete"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : "bg-amber-100 text-amber-800 border-amber-200"
                      }`}
                    >
                      {item.status}
                    </Badge>
                  </TableCell>

                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/consultations/${item._id}`}
                        className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                        title="View Consultation Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onToggleStatus(item)}
                        className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                          item.status === "complete"
                            ? "hover:bg-amber-50 text-amber-600"
                            : "hover:bg-emerald-50 text-emerald-700"
                        }`}
                        title={
                          item.status === "complete"
                            ? "Mark as Pending"
                            : "Mark as Complete"
                        }
                      >
                        {item.status === "complete" ? (
                          <Clock className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(item)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                        title="Delete Request"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
