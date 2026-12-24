"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  useDeleteLibraryMutation,
  useLibraryQuery,
  useUpdateLibraryMutation,
  useUploadLibraryMutation,
  useUploadMutation,
} from "@/hooks/api";
import type { LibraryItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import {
  createDefaultLearningContentForm,
  formatFileSizeBytes,
  type LearningContentFormState,
} from "@/constants/admin/content";
import { ContentHeader } from "./(components)/Header";
import { ContentSummaryStats } from "./(components)/SummaryStats";
import { ContentTable } from "./(components)/ContentTable";
import {
  ContentDeleteModal,
  ContentFormModal,
} from "./(components)/ContentModals";

export default function AdminContentPage() {
  const { data: libraryItems, isLoading } = useLibraryQuery();
  const createMutation = useUploadLibraryMutation();
  const updateMutation = useUpdateLibraryMutation();
  const deleteMutation = useDeleteLibraryMutation();
  const uploadMutation = useUploadMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LibraryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<LibraryItem | null>(null);
  const [form, setForm] = useState<LearningContentFormState>(
    createDefaultLearningContentForm
  );

  const resources = useMemo(() => libraryItems ?? [], [libraryItems]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const courseOptions = useMemo(
    () => [
      { value: "all", label: "All Programs" },
      ...Array.from(
        new Set(resources.map((r) => r.courseTitle).filter(Boolean))
      ).map((course) => ({ value: course, label: course })),
    ],
    [resources]
  );

  const filteredResources = useMemo(() => {
    return resources.filter((item) => {
      if (typeFilter !== "all" && item.fileType !== typeFilter) return false;
      if (courseFilter !== "all" && item.courseTitle !== courseFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          (item.courseTitle || "").toLowerCase().includes(q) ||
          item._id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [resources, typeFilter, courseFilter, searchQuery]);

  const pagination = usePagination(filteredResources, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    typeFilter !== "all" ||
    courseFilter !== "all";

  const openCreate = () => {
    setEditingItem(null);
    setForm(createDefaultLearningContentForm());
    setIsFormOpen(true);
  };

  const openEdit = (item: LibraryItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      courseTitle: item.courseTitle || "",
      fileType: item.fileType,
      fileUrl: item.fileUrl || "",
      fileSize: item.fileSize || "",
    });
    setIsFormOpen(true);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadMutation.mutateAsync({
        file,
        folder: "library",
      });
      if (uploaded?.url) {
        const detectedType: LibraryItem["fileType"] = file.type.includes("pdf")
          ? "pdf"
          : file.type.startsWith("video/")
            ? "video"
            : file.type.startsWith("image/")
              ? "image"
              : "document";
        setForm((prev) => ({
          ...prev,
          fileUrl: uploaded.url,
          fileType: detectedType,
          fileSize: formatFileSizeBytes(file.size) || prev.fileSize,
        }));
        showNotice("File uploaded.");
      }
    } catch {
      showNotice("File upload failed.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.fileUrl.trim()) return;
    const payload = {
      title: form.title.trim(),
      courseTitle: form.courseTitle.trim() || "General Curriculum",
      fileType: form.fileType,
      fileUrl: form.fileUrl.trim(),
      fileSize: form.fileSize.trim() || undefined,
    };

    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem._id, payload });
        showNotice("Learning resource updated.");
      } else {
        await createMutation.mutateAsync(payload);
        showNotice("Learning resource added.");
      }
      setIsFormOpen(false);
    } catch {
      showNotice("Failed to save resource.");
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem._id);
      setDeletingItem(null);
      showNotice("Learning resource deleted.");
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

      <ContentHeader onAddClick={openCreate} />

      <ContentSummaryStats
        totalCount={resources.length}
        pdfAndDocsCount={
          resources.filter(
            (r) => r.fileType === "pdf" || r.fileType === "document"
          ).length
        }
        mediaCount={
          resources.filter(
            (r) => r.fileType === "video" || r.fileType === "image"
          ).length
        }
      />

      <ContentTable
        isLoading={isLoading}
        items={pagination.pageItems}
        courseOptions={courseOptions}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        courseFilter={courseFilter}
        onCourseFilterChange={setCourseFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setTypeFilter("all");
          setCourseFilter("all");
        }}
        onEdit={openEdit}
        onDelete={setDeletingItem}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />

      <ContentFormModal
        isOpen={isFormOpen}
        isEditing={Boolean(editingItem)}
        form={form}
        onChange={setForm}
        onUploadFile={handleUploadFile}
        isUploading={uploadMutation.isPending}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSave}
      />

      <ContentDeleteModal
        item={deletingItem}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
