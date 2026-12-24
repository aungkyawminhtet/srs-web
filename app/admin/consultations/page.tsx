"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { usePagination } from "@/hooks/usePagination";
import {
  useConsultationsQuery,
  useCreateConsultationMutation,
  useDeleteConsultationMutation,
  useProgramsQuery,
  useUpdateConsultationMutation,
} from "@/hooks/api";
import type { ConsultationItem } from "@/lib/api/types";
import {
  createDefaultConsultationForm,
  DEFAULT_CONSULTATION_PROGRAM,
} from "@/constants/admin/consultations";
import { ConsultationsHeader } from "./(components)/Header";
import { ConsultationsSummaryStats } from "./(components)/SummaryStats";
import { ConsultationsTable } from "./(components)/ConsultationsTable";
import {
  ConsultationAddModal,
  ConsultationDeleteModal,
  ConsultationDetailModal,
} from "./(components)/ConsultationModals";

function AdminConsultationsContent() {
  const searchParams = useSearchParams();
  const viewId = searchParams?.get("view") || null;

  const { data: dbConsultations, isLoading } = useConsultationsQuery();
  const { data: dbPrograms } = useProgramsQuery();
  const createMutation = useCreateConsultationMutation();
  const updateMutation = useUpdateConsultationMutation();
  const deleteMutation = useDeleteConsultationMutation();

  const consultations: ConsultationItem[] = dbConsultations ?? [];
  const programs = dbPrograms ?? [];

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingItem, setViewingItem] = useState<ConsultationItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<ConsultationItem | null>(
    null
  );
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const [newForm, setNewForm] = useState(() => createDefaultConsultationForm());

  const showNotice = (msg: string) => {
    setErrorNotice(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const showError = (msg: string) => {
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(null), 4500);
  };

  useEffect(() => {
    if (!viewId || consultations.length === 0) return;
    const match = consultations.find((c) => c._id === viewId);
    if (match) {
      setViewingItem(match);
      if (!match.isRead) {
        updateMutation.mutate({ id: match._id, payload: { isRead: true } });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewId, consultations.length]);

  const programOptions = useMemo(() => {
    const titles = programs.map((p) => p.title).filter(Boolean);
    if (titles.length === 0) {
      return [
        {
          value: DEFAULT_CONSULTATION_PROGRAM,
          label: DEFAULT_CONSULTATION_PROGRAM,
        },
      ];
    }
    return titles.map((t) => ({ value: t, label: t }));
  }, [programs]);

  const filtered = useMemo(() => {
    return consultations.filter((item) => {
      if (selectedStatus !== "all" && item.status !== selectedStatus) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.fullName.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.requestCode.toLowerCase().includes(q) ||
          item.programTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [consultations, selectedStatus, searchQuery]);

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedStatus !== "all";

  const pendingCount = consultations.filter(
    (c) => c.status === "pending"
  ).length;
  const completeCount = consultations.filter(
    (c) => c.status === "complete"
  ).length;

  const handleToggleStatus = async (item: ConsultationItem) => {
    const nextStatus = item.status === "complete" ? "pending" : "complete";
    try {
      const updated = await updateMutation.mutateAsync({
        id: item._id,
        payload: { status: nextStatus, isRead: true },
      });
      if (viewingItem?._id === item._id) {
        setViewingItem(updated);
      }
      showNotice(`Request ${item.requestCode} marked as ${nextStatus}.`);
    } catch (err: unknown) {
      showError(
        err instanceof Error
          ? err.message
          : "Failed to update consultation status."
      );
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newForm.fullName.trim() ||
      !newForm.email.trim() ||
      !newForm.phone.trim()
    ) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        fullName: newForm.fullName.trim(),
        email: newForm.email.trim().toLowerCase(),
        phone: newForm.phone.trim(),
        grade: newForm.grade,
        programTitle:
          newForm.programTitle ||
          programOptions[0]?.value ||
          DEFAULT_CONSULTATION_PROGRAM,
        preferredDate: newForm.preferredDate,
        preferredTime: newForm.preferredTime,
        notes: newForm.notes.trim(),
      });
      showNotice(`Consultation request added for ${newForm.fullName.trim()}.`);
      setIsAddOpen(false);
      setNewForm(createDefaultConsultationForm(programOptions[0]?.value || ""));
    } catch (err: unknown) {
      showError(
        err instanceof Error
          ? err.message
          : "Failed to add consultation request."
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem._id);
      if (viewingItem?._id === deletingItem._id) {
        setViewingItem(null);
      }
      showNotice(`Deleted consultation request ${deletingItem.requestCode}.`);
      setDeletingItem(null);
    } catch (err: unknown) {
      showError(
        err instanceof Error
          ? err.message
          : "Failed to delete consultation request."
      );
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-rose-200 border border-rose-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      <ConsultationsHeader />

      <ConsultationsSummaryStats
        totalCount={consultations.length}
        pendingCount={pendingCount}
        completeCount={completeCount}
      />

      <ConsultationsTable
        isLoading={isLoading}
        items={pagination.pageItems}
        filteredCount={filtered.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setSelectedStatus("all");
        }}
        onToggleStatus={handleToggleStatus}
        onDeleteRequest={setDeletingItem}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />

      <ConsultationDetailModal
        item={viewingItem}
        isUpdating={updateMutation.isPending}
        onClose={() => setViewingItem(null)}
        onToggleStatus={handleToggleStatus}
      />

      <ConsultationAddModal
        isOpen={isAddOpen}
        form={newForm}
        onChange={setNewForm}
        programOptions={programOptions}
        isSubmitting={createMutation.isPending}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAdd}
      />

      <ConsultationDeleteModal
        item={deletingItem}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

export default function AdminConsultationsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-xs text-slate-400">
          Loading consultations...
        </div>
      }
    >
      <AdminConsultationsContent />
    </Suspense>
  );
}
