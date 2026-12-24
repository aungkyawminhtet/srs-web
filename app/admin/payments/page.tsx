"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  useAllEnrollmentsQuery,
  useDeleteEnrollmentMutation,
  useUpdateEnrollmentStatusMutation,
} from "@/hooks/api";
import type { EnrollmentItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import {
  getPaymentAmount,
  getPaymentInvoice,
  PAYMENT_CSV_HEADERS,
} from "@/constants/admin/payments";
import { PaymentsHeader } from "./(components)/Header";
import { PaymentsSummaryStats } from "./(components)/SummaryStats";
import { PaymentsTable } from "./(components)/PaymentsTable";
import {
  PaymentDeleteModal,
  PaymentDetailModal,
} from "./(components)/PaymentModals";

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

  const approvedRevenue = list
    .filter((i) => i.status === "approved")
    .reduce((sum, i) => sum + getPaymentAmount(i), 0);
  const pendingCount = list.filter((i) => i.status === "pending").length;
  const approvedCount = list.filter((i) => i.status === "approved").length;

  const filtered = list.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (methodFilter !== "all" && item.paymentMethod !== methodFilter) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      getPaymentInvoice(item).toLowerCase().includes(q) ||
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
    showNotice(`Invoice ${getPaymentInvoice(item)} marked as ${nextStatus}.`);
    if (viewingItem?._id === item._id) {
      setViewingItem({ ...item, status: nextStatus });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    await deleteMutation.mutateAsync(deletingItem._id);
    showNotice(`Invoice ${getPaymentInvoice(deletingItem)} deleted.`);
    setDeletingItem(null);
  };

  const handleExportCsv = () => {
    const rows = filtered.map((item) => [
      getPaymentInvoice(item),
      `"${(item.studentName || "Student").replace(/"/g, '""')}"`,
      item.studentEmail || "-",
      `"${(item.programTitle || "").replace(/"/g, '""')}"`,
      getPaymentAmount(item),
      item.paymentMethod,
      new Date(
        item.paymentDate || item.createdAt || Date.now()
      ).toLocaleDateString(),
      item.status,
    ]);
    const csv =
      "data:text/csv;charset=utf-8," +
      [PAYMENT_CSV_HEADERS.join(","), ...rows.map((r) => r.join(","))].join(
        "\n"
      );
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute(
      "download",
      `payments_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const hasFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "all" ||
    methodFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <PaymentsHeader onExportCsv={handleExportCsv} />

      <PaymentsSummaryStats
        totalInvoices={list.length}
        approvedRevenue={approvedRevenue}
        approvedCount={approvedCount}
        pendingCount={pendingCount}
      />

      <PaymentsTable
        isLoading={isLoading}
        items={pagination.pageItems}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        methodFilter={methodFilter}
        onMethodFilterChange={setMethodFilter}
        hasFilters={hasFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setStatusFilter("all");
          setMethodFilter("all");
        }}
        onStatusUpdate={handleStatusUpdate}
        onDeleteRequest={setDeletingItem}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />

      <PaymentDetailModal
        item={viewingItem}
        onClose={() => setViewingItem(null)}
        onStatusUpdate={handleStatusUpdate}
      />

      <PaymentDeleteModal
        item={deletingItem}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
