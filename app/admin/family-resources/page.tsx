"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Upload,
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
import { Switch } from "@/components/ui/switch";
import {
  usePlatformPostsQuery,
  useCreatePlatformPostMutation,
  useUpdatePlatformPostMutation,
  useDeletePlatformPostMutation,
  useUploadMutation,
} from "@/hooks/api";
import type { PlatformPostItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";

const RESOURCE_CATEGORIES = [
  "Parent Guide",
  "Study Tips",
  "Exam Prep",
  "School Navigation",
  "General",
];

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
  const [deletingItem, setDeletingItem] = useState<PlatformPostItem | null>(null);

  const [form, setForm] = useState({
    title: "",
    category: RESOURCE_CATEGORIES[0],
    metricBadge: "5 min read",
    summary: "",
    content: "",
    imageUrl: "",
    externalUrl: "",
    isPublished: true,
  });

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
    setForm({
      title: "",
      category: RESOURCE_CATEGORIES[0],
      metricBadge: "5 min read",
      summary: "",
      content: "",
      imageUrl: "",
      externalUrl: "",
      isPublished: true,
    });
    setIsModalOpen(true);
  };

  const openEdit = (item: PlatformPostItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      category: item.category || RESOURCE_CATEGORIES[0],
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

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Family resources
        </h1>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Resource</span>
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Resources
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {list.length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Published
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {list.filter((i) => i.isPublished).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Drafts
          </div>
          <div className="text-2xl font-black text-slate-500 mt-1 font-display">
            {list.filter((i) => !i.isPublished).length}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search resource title or category..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setCategoryFilter("all");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "all", label: "All Categories" },
              ...RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "published", label: "Published" },
              { value: "draft", label: "Draft" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Resource
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Category
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Read Time
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Status
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-48" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-24 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-12 text-center text-slate-400"
                  >
                    No family resources added yet. Click &ldquo;Add Resource&rdquo; to publish articles or guides to the client site.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((item) => (
                  <TableRow
                    key={item._id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{item.title}</div>
                      {item.summary && (
                        <div className="text-[11px] text-slate-500 truncate max-w-md">
                          {item.summary}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border-slate-200"
                      >
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600 font-medium">
                      {item.metricBadge || "—"}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(item)}
                        className="cursor-pointer"
                      >
                        <Badge
                          variant="outline"
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            item.isPublished
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {item.isPublished ? "Published" : "Draft"}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingItem(item)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                          title="Delete"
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
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      {/* Preview Modal */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl relative space-y-4 my-8">
            <button
              type="button"
              onClick={() => setViewingItem(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-1 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C]">
                {viewingItem.category}
                {viewingItem.metricBadge ? ` · ${viewingItem.metricBadge}` : ""}
              </span>
              <h3 className="text-xl font-black text-[#0B1E2B] font-display">
                {viewingItem.title}
              </h3>
            </div>
            {viewingItem.summary && (
              <p className="text-xs font-semibold text-slate-600">
                {viewingItem.summary}
              </p>
            )}
            <div className="text-xs text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
              {viewingItem.content || "No body content provided."}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="px-4 py-2 bg-[#0B1E2B] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                {editingItem ? "Edit Resource" : "Add Family Resource"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Category
                  </label>
                  <FormSelect
                    value={form.category}
                    onChange={(val) => setForm({ ...form, category: val })}
                    options={RESOURCE_CATEGORIES.map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Read Time / Label
                  </label>
                  <input
                    type="text"
                    placeholder="5 min read"
                    value={form.metricBadge}
                    onChange={(e) =>
                      setForm({ ...form, metricBadge: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Short Summary *
                </label>
                <input
                  type="text"
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Full Guide Content
                </label>
                <textarea
                  rows={4}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    External Link / PDF (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={form.externalUrl}
                    onChange={(e) =>
                      setForm({ ...form, externalUrl: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Cover Image (optional)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="URL or upload"
                      value={form.imageUrl}
                      onChange={(e) =>
                        setForm({ ...form, imageUrl: e.target.value })
                      }
                      className="flex-1 min-w-0 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <label className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold inline-flex items-center cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadImage}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-bold text-slate-700">
                  Publish on client site
                </span>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(checked) =>
                    setForm({ ...form, isPublished: checked })
                  }
                  className="data-checked:bg-[#0A5C4C]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-4 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Delete Resource
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Remove <strong className="text-slate-800">{deletingItem.title}</strong>?
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
