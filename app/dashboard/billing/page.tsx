"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Download, Plus, CreditCard } from "lucide-react";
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
import { useMyEnrollmentsQuery } from "@/hooks/api";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

export default function BillingPage() {
  const { data: enrollments, isLoading } = useMyEnrollmentsQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const list = enrollments ?? [];

  const filtered = list.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const inv = ((item as any).invoiceNumber || item._id || "").toLowerCase();
    return (
      inv.includes(q) ||
      (item.programTitle || "").toLowerCase().includes(q) ||
      (item.paymentMethod || "").toLowerCase().includes(q)
    );
  });

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Billing
        </h1>

        <Link
          href="/dashboard/enrollment"
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Enrollment</span>
        </Link>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search invoice, program, method..."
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
            options={[
              { value: "all", label: "All" },
              { value: "approved", label: "Approved" },
              { value: "pending", label: "Pending" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </TableToolbar>

        <Table className="text-xs">
          <TableHeader className="bg-slate-50/75">
            <TableRow>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">Invoice</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Program</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Date</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Amount</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Method</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Status</TableHead>
              <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Receipt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="py-4 px-4"><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-44" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-4 text-right"><Skeleton className="h-7 w-16 ml-auto rounded-lg" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-slate-400">
                  <CreditCard className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                  <div>No payment records yet.</div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((item) => {
                const invoiceNo =
                  (item as any).invoiceNumber || `INV-${String(item._id).slice(-6).toUpperCase()}`;
                const amt = Number((item as any).amount ?? item.amountPaid ?? 0);
                const dateStr = new Date(
                  item.paymentDate || item.createdAt || Date.now()
                ).toLocaleDateString();

                return (
                  <TableRow key={item._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-4 px-4 font-mono font-bold text-slate-900">
                      {invoiceNo}
                    </TableCell>
                    <TableCell className="py-4 px-3 font-bold text-slate-800">
                      {item.programTitle}
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-600">{dateStr}</TableCell>
                    <TableCell className="py-4 px-3 font-bold text-[#0A5C4C]">
                      {amt.toLocaleString()} MMK
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-700">{item.paymentMethod}</TableCell>
                    <TableCell className="py-4 px-3">
                      <Badge
                        variant="outline"
                        className={
                          item.status === "approved"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                            : item.status === "rejected"
                            ? "bg-rose-50 text-rose-700 border-rose-200 capitalize"
                            : "bg-amber-50 text-amber-800 border-amber-200 capitalize"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Print</span>
                      </button>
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
    </div>
  );
}
