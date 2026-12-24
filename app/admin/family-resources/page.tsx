"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  useCreatePlatformPostMutation,
  useDeletePlatformPostMutation,
  usePlatformPostsQuery,
  useUpdatePlatformPostMutation,
  useUploadMutation,
} from "@/hooks/api";
import type { PlatformPostItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import {
  createDefaultFamilyResourceForm,
  FAMILY_RESOURCE_CATEGORIES,
} from "@/constants/admin/family-resources";
import { FamilyResourcesHeader } from "./(components)/Header";
import { FamilyResourcesSummaryStats } from "./(components)/SummaryStats";
import { FamilyResourcesTable } from "./(components)/FamilyResourcesTable";
import {
  FamilyResourceDeleteModal,
  FamilyResourceFormModal,
  FamilyResourcePreviewModal,
} from "./(components)/FamilyResourceModals";

export default function AdminFamilyResourcesPage() {
  const { data: resources, isLoading } = usePlatformPostsQuery({
    type: "resource",
  });
  const createMutation = useCreatePlatformPostMutation();
  const updateMutation = useUpdatePlatformPostMutation();
  const deleteMutation = useDeletePlatformPostMutation();
  const uploadMutation = useUploadMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PlatformPostItem | null>(null);
  const [viewingItem, setViewingItem] = useState<PlatformPostItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<PlatformPostItem | null>(
    null
  );

  const [form, setForm] = useState(createDefaultFamilyResourceForm);

  const list = resources ?? [];

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const filtered = useMemo(() => {
    return list.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter === "published" && !item.isPublished) return false;
      if (statusFilter === "draft" && item.isPublished) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [list, categoryFilter, statusFilter, searchQuery]);

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== "all" ||
    statusFilter !== "all";

  const openCreate = () => {
    setEditingItem(null);
    setForm(createDefaultFamilyResourceForm());
    setIsModalOpen(true);
  };

  const openEdit = (item: PlatformPostItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      category: item.category || FAMILY_RESOURCE_CATEGORIES[0],
      metricBadge: item.metricBadge || "5 min read",
      summary: item.summary || "",
      content: item.content || "",
      imageUrl: item.imageUrl || "",
      externalUrl: item.externalUrl || "",
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadMutation.mutateAsync({
        file,
        folder: "resources",
      });
      if (uploaded?.url) {
        setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
        showNotice("Image uploaded.");
      }
    } catch {
      showNotice("Image upload failed.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      if (editingItem) {
        await updateMutation.mutateAsync({
          id: editingItem._id,
          payload: { ...form, type: "resource" },
        });
        showNotice("Resource updated.");
      } else {
        await createMutation.mutateAsync({ ...form, type: "resource" });
        showNotice("Resource published.");
      }
      setIsModalOpen(false);
    } catch {
      showNotice("Failed to save resource.");
    }
  };

  const handleTogglePublish = async (item: PlatformPostItem) => {
    try {
      await updateMutation.mutateAsync({
        id: item._id,
        payload: { isPublished: !item.isPublished },
      });
      showNotice(item.isPublished ? "Moved to Draft." : "Published live.");
    } catch {
      showNotice("Failed to update status.");
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem._id);
      setDeletingItem(null);
      showNotice("Resource deleted.");
    } catch {
      showNotice("Failed to delete resource.");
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

      <FamilyResourcesHeader onAddClick={openCreate} />

      <FamilyResourcesSummaryStats
        totalCount={list.length}
        publishedCount={list.filter((i) => i.isPublished).length}
        draftCount={list.filter((i) => !i.isPublished).length}
      />

      <FamilyResourcesTable
        isLoading={isLoading}
        items={pagination.pageItems}
        filteredCount={filtered.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setCategoryFilter("all");
          setStatusFilter("all");
        }}
        onTogglePublish={handleTogglePublish}
        onEdit={openEdit}
        onDelete={setDeletingItem}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />

      <FamilyResourcePreviewModal
        item={viewingItem}
        onClose={() => setViewingItem(null)}
      />

      <FamilyResourceFormModal
        isOpen={isModalOpen}
        isEditing={Boolean(editingItem)}
        form={form}
        onChange={setForm}
        onUploadImage={handleUploadImage}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />

      <FamilyResourceDeleteModal
        item={deletingItem}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
