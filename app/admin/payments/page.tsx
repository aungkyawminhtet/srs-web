"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  Trash2,
  CreditCard,
  X,
} from "lucide-react";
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
import {
  useAllEnrollmentsQuery,
  useUpdateEnrollmentStatusMutation,
  useDeleteEnrollmentMutation,
} from "@/hooks/api";
import type { EnrollmentItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

export default function AdminPaymentsPage() {
  const { data: enrollments, isLoading } = useAllEnrollmentsQuery();
  const updateStatusMutation = useUpdateEnrollmentStatusMutation();
  const deleteMutation = useDeleteEnrollmentMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const [viewingItem, setViewingItem] = useState<EnrollmentItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<EnrollmentItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const list = enrollments ?? [];

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const getAmount = (item: EnrollmentItem) =>
    Number((item as any).amount ?? item.amountPaid ?? 0);

  const getInvoice = (item: EnrollmentItem) =>
    (item as any).invoiceNumber || `INV-${String(item._id).slice(-6).toUpperCase()}`;

  const getReceipt = (item: EnrollmentItem) =>
    (item as any).receiptImage || item.paymentSlipUrl || "";

  const approvedRevenue = list
    .filter((i) => i.status === "approved")
    .reduce((sum, i) => sum + getAmount(i), 0);
  const pendingCount = list.filter((i) => i.status === "pending").length;
  const approvedCount = list.filter((i) => i.status === "approved").length;

  const filtered = list.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (methodFilter !== "all" && item.paymentMethod !== methodFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      getInvoice(item).toLowerCase().includes(q) ||
      (item.studentName || "").toLowerCase().includes(q) ||
      (item.studentEmail || "").toLowerCase().includes(q) ||
      (item.programTitle || "").toLowerCase().includes(q)
    );
  });

  const pagination = usePagination(filtered, 50);

  const handleStatusUpdate = async (
    item: EnrollmentItem,
    nextStatus: "approved" | "rejected"
  ) => {
    await updateStatusMutation.mutateAsync({
      id: item._id,
      status: nextStatus,
    });
    showNotice(`Invoice ${getInvoice(item)} marked as ${nextStatus}.`);
    if (viewingItem?._id === item._id) {
      setViewingItem({ ...item, status: nextStatus });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    await deleteMutation.mutateAsync(deletingItem._id);
    showNotice(`Invoice ${getInvoice(deletingItem)} deleted.`);
    setDeletingItem(null);
  };

  const handleExportCsv = () => {
    const headers = ["Invoice", "Student", "Email", "Program", "Amount (MMK)", "Method", "Date", "Status"];
    const rows = filtered.map((item) => [
      getInvoice(item),
      `"${(item.studentName || "Student").replace(/"/g, '""')}"`,
      item.studentEmail || "-",
      `"${(item.programTitle || "").replace(/"/g, '""')}"`,
      getAmount(item),
      item.paymentMethod,
      new Date(item.paymentDate || item.createdAt || Date.now()).toLocaleDateString(),
      item.status,
    ]);
    const csv =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", `payments_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const hasFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all" || methodFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Clean Single-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Payments
        </h1>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Total Invoices
          </span>
          <div className="text-2xl font-black text-[#0B1E2B] font-display">
            {list.length}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Verified Revenue
          </span>
          <div className="text-2xl font-black text-[#0A5C4C] font-display">
            {approvedRevenue.toLocaleString()} <span className="text-xs font-bold">MMK</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Approved
          </span>
          <div className="text-2xl font-black text-emerald-700 font-display">
            {approvedCount}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Pending Review
          </span>
          <div className="text-2xl font-black text-amber-600 font-display">
            {pendingCount}
          </div>
        </div>
      </div>

      {/* Unified Table Card: Compact Toolbar + Full-Width Table + Pagination */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search invoice, student, course..."
            />
          }
          showReset={hasFilters}
          onReset={() => {
            setSearchQuery("");
            setStatusFilter("all");
            setMethodFilter("all");
          }}
        >
          <FilterSelect
            label="Method"
            value={methodFilter}
            onChange={setMethodFilter}
            options={[
              { value: "all", label: "All" },
              { value: "KBZPay", label: "KBZPay" },
              { value: "Wave Pay", label: "Wave Pay" },
              { value: "CB Pay", label: "CB Pay" },
              { value: "AYA Pay", label: "AYA Pay" },
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </TableToolbar>

        <Table className="text-xs">
          <TableHeader className="bg-slate-50/75">
            <TableRow>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">Invoice</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Student</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Program</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Amount</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Method</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Date</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Status</TableHead>
              <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="py-4 px-4"><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-4 text-right"><Skeleton className="h-7 w-24 ml-auto rounded-lg" /></TableCell>
                </TableRow>
              ))
            ) : pagination.pageItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-slate-400">
                  <CreditCard className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                  <div>No payment records found.</div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((item) => {
                const inv = getInvoice(item);
                const amt = getAmount(item);
                const dateStr = new Date(
                  item.paymentDate || item.createdAt || Date.now()
                ).toLocaleDateString();

                return (
                  <TableRow key={item._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {inv}
                    </TableCell>
                    <TableCell className="py-3.5 px-3">
                      <div className="font-bold text-slate-900">
                        {item.studentName || "Student"}
                      </div>
                      {item.studentEmail && (
                        <div className="text-[11px] text-slate-400">{item.studentEmail}</div>
                      )}
                    </TableCell>
                    <TableCell className="py-3.5 px-3 font-medium text-slate-800 max-w-[220px] truncate">
                      {item.programTitle}
                    </TableCell>
                    <TableCell className="py-3.5 px-3 font-bold text-[#0A5C4C]">
                      {amt.toLocaleString()} MMK
                    </TableCell>
                    <TableCell className="py-3.5 px-3 text-slate-700">
                      {item.paymentMethod}
                    </TableCell>
                    <TableCell className="py-3.5 px-3 text-slate-500">{dateStr}</TableCell>
                    <TableCell className="py-3.5 px-3">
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
                            onClick={() => handleStatusUpdate(item, "approved")}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                            title="Approve payment"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {item.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(item, "rejected")}
                            className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-700 cursor-pointer"
                            title="Reject payment"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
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
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      {/* Receipt & Payment Detail Modal */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[88vh] overflow-y-auto p-6 border border-slate-200 shadow-2xl space-y-4 relative">
            <button
              type="button"
              onClick={() => setViewingItem(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-mono font-bold text-[#0A5C4C]">
                {getInvoice(viewingItem)}
              </span>
              <h2 className="text-lg font-black text-[#0B1E2B] font-display mt-0.5">
                {viewingItem.programTitle}
              </h2>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Student</span>
                <span className="font-bold text-slate-900">
                  {viewingItem.studentName || "Student"}
                </span>
              </div>
              {viewingItem.studentEmail && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Email</span>
                  <span className="text-slate-700">{viewingItem.studentEmail}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Amount</span>
                <span className="font-bold text-[#0A5C4C]">
                  {getAmount(viewingItem).toLocaleString()} MMK
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Method</span>
                <span className="font-semibold text-slate-800">{viewingItem.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span className="font-bold capitalize text-slate-900">{viewingItem.status}</span>
              </div>
            </div>

            {getReceipt(viewingItem) && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-600 block">
                  Uploaded Payment Slip
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getReceipt(viewingItem)}
                  alt="Payment receipt"
                  className="w-full max-h-64 object-contain rounded-2xl border border-slate-200 bg-slate-50"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              {viewingItem.status !== "rejected" && (
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(viewingItem, "rejected")}
                  className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                >
                  Reject
                </button>
              )}
              {viewingItem.status !== "approved" && (
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(viewingItem, "approved")}
                  className="px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold cursor-pointer"
                >
                  Approve Payment
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-[#0B1E2B] font-display">
              Delete Payment Record?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Remove invoice <strong>{getInvoice(deletingItem)}</strong> ({deletingItem.programTitle})? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
