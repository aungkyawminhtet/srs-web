"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Eye,
  Trash2,
  XCircle,
} from "lucide-react";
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
import type { EnrollmentItem } from "@/lib/api/types";
import {
  getPaymentAmount,
  getPaymentInvoice,
  getPaymentStatusBadgeClass,
  PAYMENT_LABELS,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  PAYMENT_TABLE_HEADERS,
} from "@/constants/admin/payments";

interface PaymentsTableProps {
  isLoading: boolean;
  items: EnrollmentItem[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  methodFilter: string;
  onMethodFilterChange: (val: string) => void;
  hasFilters: boolean;
  onResetFilters: () => void;
  onStatusUpdate: (
    item: EnrollmentItem,
    nextStatus: "approved" | "rejected"
  ) => void;
  onDeleteRequest: (item: EnrollmentItem) => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function PaymentsTable({
  isLoading,
  items,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  methodFilter,
  onMethodFilterChange,
  hasFilters,
  onResetFilters,
  onStatusUpdate,
  onDeleteRequest,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: PaymentsTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={PAYMENT_LABELS.searchPlaceholder}
          />
        }
        showReset={hasFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Method"
          value={methodFilter}
          onChange={onMethodFilterChange}
          options={PAYMENT_METHOD_OPTIONS}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={PAYMENT_STATUS_OPTIONS}
        />
      </TableToolbar>

      <Table className="text-xs">
        <TableHeader className="bg-slate-50/75">
          <TableRow>
            {PAYMENT_TABLE_HEADERS.map((col) => (
              <TableHead
                key={col.key}
                className={`py-3.5 ${
                  col.key === "invoice" || col.key === "actions"
                    ? "px-4"
                    : "px-3"
                } font-bold text-slate-500 ${
                  col.align === "right" ? "text-right" : ""
                }`}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="py-4 px-4">
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-32" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-40" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-5 w-16 rounded-full" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </TableCell>
                <TableCell className="py-4 px-4 text-right">
                  <Skeleton className="h-7 w-24 ml-auto rounded-lg" />
                </TableCell>
              </TableRow>
            ))
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={PAYMENT_TABLE_HEADERS.length}
                className="py-12 text-center text-slate-400"
              >
                <CreditCard className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                <div>{PAYMENT_LABELS.emptyState}</div>
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const inv = getPaymentInvoice(item);
              const amt = getPaymentAmount(item);
              const dateStr = new Date(
                item.paymentDate || item.createdAt || Date.now()
              ).toLocaleDateString();

              return (
                <TableRow key={item._id} className="hover:bg-slate-50/60">
                  <TableCell className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    <Link
                      href={`/admin/payments/${item._id}`}
                      className="hover:text-[#0A5C4C] hover:underline"
                    >
                      {inv}
                    </Link>
                  </TableCell>
                  <TableCell className="py-3.5 px-3">
                    <div className="font-bold text-slate-900">
                      {item.studentName || "Student"}
                    </div>
                    {item.studentEmail && (
                      <div className="text-[11px] text-slate-400">
                        {item.studentEmail}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="py-3.5 px-3 font-medium text-slate-800 max-w-[220px] truncate">
                    {item.programTitle}
                  </TableCell>
                  <TableCell className="py-3.5 px-3 font-bold text-[#0A5C4C]">
                    {amt.toLocaleString()} {PAYMENT_LABELS.currencyUnit}
                  </TableCell>
                  <TableCell className="py-3.5 px-3 text-slate-700">
                    {item.paymentMethod}
                  </TableCell>
                  <TableCell className="py-3.5 px-3 text-slate-500">
                    {dateStr}
                  </TableCell>
                  <TableCell className="py-3.5 px-3">
                    <Badge
                      variant="outline"
                      className={getPaymentStatusBadgeClass(item.status)}
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/payments/${item._id}`}
                        className="p-1.5 rounded-lg hover:bg-sky-50 text-slate-600 hover:text-sky-700 transition-colors"
                        title="View receipt & details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {item.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => onStatusUpdate(item, "approved")}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                          title="Approve payment"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      {item.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => onStatusUpdate(item, "rejected")}
                          className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-700 cursor-pointer"
                          title="Reject payment"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(item)}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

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
