"use client";

import React from "react";
import Link from "next/link";
import { CreditCard, FileText } from "lucide-react";
import type { EnrollmentItem } from "@/lib/api/types";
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
import {
  BILLING_EMPTY_STATE,
  BILLING_INVOICE_META,
  BILLING_PAGE_HEADER,
  BILLING_STATUS_BADGE_CLASSES,
  BILLING_STATUS_FILTERS,
  BILLING_TABLE_HEADERS,
} from "@/constants/dashboard/billing";

export type ExtendedBillingItem = EnrollmentItem & {
  invoiceNumber?: string;
  amount?: number;
};

export function formatInvoiceNumber(item: ExtendedBillingItem): string {
  return (
    item.invoiceNumber || `INV-${String(item._id).slice(-6).toUpperCase()}`
  );
}

interface BillingInvoicesTableProps {
  items: ExtendedBillingItem[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
}

export function BillingInvoicesTable({
  items,
  isLoading,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: BillingInvoicesTableProps) {
  const pagination = usePagination(items, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={BILLING_PAGE_HEADER.searchPlaceholder}
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onStatusFilterChange("all");
        }}
      >
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={BILLING_STATUS_FILTERS}
        />
      </TableToolbar>

      <Table className="text-xs">
        <TableHeader className="bg-slate-50/75">
          <TableRow>
            {BILLING_TABLE_HEADERS.map((col, idx) => (
              <TableHead
                key={col.label}
                className={`py-3.5 ${
                  idx === 0 || idx === BILLING_TABLE_HEADERS.length - 1
                    ? "px-4"
                    : "px-3"
                } ${
                  col.align === "right" ? "text-right" : ""
                } font-bold text-slate-500`}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="py-4 px-4">
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-44" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-5 w-16 rounded-full" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </TableCell>
                <TableCell className="py-4 px-4 text-right">
                  <Skeleton className="h-7 w-16 ml-auto rounded-lg" />
                </TableCell>
              </TableRow>
            ))
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={BILLING_TABLE_HEADERS.length}
                className="py-12 text-center text-slate-400"
              >
                <CreditCard className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                <div>{BILLING_EMPTY_STATE.message}</div>
              </TableCell>
            </TableRow>
          ) : (
            pagination.pageItems.map((item) => {
              const invoiceNo = formatInvoiceNumber(item);
              const amt = Number(item.amount ?? item.amountPaid ?? 0);
              const dateStr = new Date(
                item.paymentDate || item.createdAt || Date.now()
              ).toLocaleDateString();
              const detailHref = `/dashboard/billing/${item._id}`;
              const badgeClass =
                BILLING_STATUS_BADGE_CLASSES[item.status] ||
                BILLING_STATUS_BADGE_CLASSES.pending;

              return (
                <TableRow key={item._id} className="hover:bg-slate-50/60">
                  <TableCell className="py-4 px-4 font-mono font-bold text-slate-900">
                    <Link
                      href={detailHref}
                      className="text-[#0A5C4C] hover:underline"
                    >
                      {invoiceNo}
                    </Link>
                  </TableCell>
                  <TableCell className="py-4 px-3 font-bold text-slate-800">
                    <Link
                      href={detailHref}
                      className="hover:text-[#0A5C4C] transition-colors"
                    >
                      {item.programTitle}
                    </Link>
                  </TableCell>
                  <TableCell className="py-4 px-3 text-slate-600">
                    {dateStr}
                  </TableCell>
                  <TableCell className="py-4 px-3 font-bold text-[#0A5C4C]">
                    {amt.toLocaleString()}{" "}
                    {BILLING_INVOICE_META.defaultCurrency}
                  </TableCell>
                  <TableCell className="py-4 px-3 text-slate-700">
                    {item.paymentMethod}
                  </TableCell>
                  <TableCell className="py-4 px-3">
                    <Badge variant="outline" className={badgeClass}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 px-4 text-right">
                    <Link
                      href={detailHref}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Invoice</span>
                    </Link>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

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
