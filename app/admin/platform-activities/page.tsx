"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Trophy,
  Calendar,
  PhoneCall,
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
  useSiteContactQuery,
  useUpdateSiteContactMutation,
  useUploadMutation,
} from "@/hooks/api";
import type { PlatformPostItem, SiteContactInfo } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";

type ActiveTab = "activity" | "achievement" | "contact";

const ACTIVITY_CATEGORIES = [
  "Workshop",
  "Event",
  "Competition",
  "Community",
  "Announcement",
];

const ACHIEVEMENT_CATEGORIES = [
  "Student Award",
  "Exam Milestone",
  "Platform Milestone",
  "Scholarship",
];

export default function AdminPlatformActivitiesPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("activity");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const { data: allActivities, isLoading: loadingActivities } =
    usePlatformPostsQuery({ type: "activity" });
  const { data: allAchievements, isLoading: loadingAchievements } =
    usePlatformPostsQuery({ type: "achievement" });
  const { data: contactData, isLoading: loadingContact } = useSiteContactQuery();

  const createMutation = useCreatePlatformPostMutation();
  const updateMutation = useUpdatePlatformPostMutation();
  const deleteMutation = useDeletePlatformPostMutation();
  const updateContactMutation = useUpdateSiteContactMutation();
  const uploadMutation = useUploadMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PlatformPostItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<PlatformPostItem | null>(null);

  const [postForm, setPostForm] = useState({
    title: "",
    category: "Workshop",
    eventDate: new Date().toISOString().slice(0, 10),
    metricBadge: "",
    summary: "",
    content: "",
    imageUrl: "",
    isPublished: true,
  });

  const [contactForm, setContactForm] = useState<SiteContactInfo>({
    email: "support@technoversemyanmar.com",
    phone: "09953324555",
    address: "Yangon, Myanmar",
    officeHours: "Mon – Sat · 9:00 AM – 6:00 PM",
    facebookUrl: "https://www.facebook.com/Technoverse.myanmar?mibextid=ZbWKwL",
    telegramUrl: "https://t.me/+hwJ3Vwwk9mJhYjhl",
    youtubeUrl: "https://www.youtube.com/@technoversemyanmar7623",
    tiktokUrl: "https://www.tiktok.com/@technoverse.myanm?_t=ZS-8y4QhpJtnIG&_r=1",
    note: "",
  });

  useEffect(() => {
    if (contactData) {
      setContactForm({
        email: contactData.email || "",
        phone: contactData.phone || "",
        address: contactData.address || "",
        officeHours: contactData.officeHours || "",
        facebookUrl: contactData.facebookUrl || "",
        telegramUrl: contactData.telegramUrl || "",
        youtubeUrl: contactData.youtubeUrl || "",
        tiktokUrl: contactData.tiktokUrl || "",
        note: contactData.note || "",
      });
    }
  }, [contactData]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const currentList =
    activeTab === "activity" ? allActivities ?? [] : allAchievements ?? [];
  const isLoading =
    activeTab === "activity" ? loadingActivities : loadingAchievements;

  const filtered = useMemo(() => {
    return currentList.filter((item) => {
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
  }, [currentList, statusFilter, searchQuery]);

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  const openCreateModal = () => {
    setEditingItem(null);
    setPostForm({
      title: "",
      category:
        activeTab === "achievement" ? ACHIEVEMENT_CATEGORIES[0] : ACTIVITY_CATEGORIES[0],
      eventDate: "",
      metricBadge: "",
      summary: "",
      content: "",
      imageUrl: "",
      isPublished: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: PlatformPostItem) => {
    setEditingItem(item);
    setPostForm({
      title: item.title,
      category: item.category || "General",
      eventDate: item.eventDate || "",
      metricBadge: item.metricBadge || "",
      summary: item.summary || "",
      content: item.content || "",
      imageUrl: item.imageUrl || "",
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
        folder: "platform",
      });
      if (uploaded?.url) {
        setPostForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
        showNotice("Image uploaded.");
      }
    } catch {
      showNotice("Image upload failed.");
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.title.trim()) return;
    const postType = activeTab === "achievement" ? "achievement" : "activity";

    try {
      if (editingItem) {
        await updateMutation.mutateAsync({
          id: editingItem._id,
          payload: { ...postForm, type: postType },
        });
        showNotice("Updated successfully.");
      } else {
        await createMutation.mutateAsync({
          ...postForm,
          type: postType,
        });
        showNotice("Created successfully.");
      }
      setIsModalOpen(false);
    } catch {
      showNotice("Failed to save item.");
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
      showNotice("Deleted successfully.");
    } catch {
      showNotice("Failed to delete item.");
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateContactMutation.mutateAsync(contactForm);
      showNotice("Contact info saved and published.");
    } catch {
      showNotice("Failed to save contact info.");
    }
  };

  const categoryOptions = (
    activeTab === "achievement" ? ACHIEVEMENT_CATEGORIES : ACTIVITY_CATEGORIES
  ).map((c) => ({ value: c, label: c }));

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
          Activities &amp; contact
        </h1>

        {activeTab !== "contact" && (
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>
              {activeTab === "achievement" ? "Add Achievement" : "Add Activity"}
            </span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => {
            setActiveTab("activity");
            setSearchQuery("");
            setStatusFilter("all");
          }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
            activeTab === "activity"
              ? "bg-[#0B1E2B] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Activities ({(allActivities ?? []).length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("achievement");
            setSearchQuery("");
            setStatusFilter("all");
          }}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
            activeTab === "achievement"
              ? "bg-[#0B1E2B] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>Achievements ({(allAchievements ?? []).length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("contact")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
            activeTab === "contact"
              ? "bg-[#0B1E2B] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Contact Info</span>
        </button>
      </div>

      {/* Contact Info Tab */}
      {activeTab === "contact" ? (
        <form
          onSubmit={handleSaveContact}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 max-w-3xl space-y-5"
        >
          {loadingContact ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    Support Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={contactForm.phone}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    Address / Location
                  </label>
                  <input
                    type="text"
                    value={contactForm.address}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, address: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    Office Hours
                  </label>
                  <input
                    type="text"
                    value={contactForm.officeHours}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        officeHours: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    Facebook URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://facebook.com/..."
                    value={contactForm.facebookUrl || ""}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        facebookUrl: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1.5">
                    Telegram URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://t.me/..."
                    value={contactForm.telegramUrl || ""}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        telegramUrl: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="font-bold text-slate-700 block mb-1.5">
                  Contact Intro Note
                </label>
                <textarea
                  rows={3}
                  value={contactForm.note || ""}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, note: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={updateContactMutation.isPending}
                  className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {updateContactMutation.isPending && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Save Contact Info</span>
                </button>
              </div>
            </>
          )}
        </form>
      ) : (
        /* Activities & Achievements Table */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <TableToolbar
            search={
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder={`Search ${activeTab}s...`}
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
                    Title
                  </TableHead>
                  <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                    Category
                  </TableHead>
                  <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                    {activeTab === "achievement" ? "Highlight" : "Date"}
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
                        <Skeleton className="h-4 w-44" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-5 w-20 rounded-full" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4 text-right">
                        <Skeleton className="h-7 w-16 ml-auto rounded-lg" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-12 text-center text-slate-400"
                    >
                      No {activeTab}s added yet. Click &ldquo;Add{" "}
                      {activeTab === "achievement" ? "Achievement" : "Activity"}
                      &rdquo; to publish on the client page.
                    </TableCell>
                  </TableRow>
                ) : (
                  pagination.pageItems.map((item) => (
                    <TableRow
                      key={item._id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <TableCell className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">
                          {item.title}
                        </div>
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
                        {activeTab === "achievement"
                          ? item.metricBadge || item.eventDate || "—"
                          : item.eventDate || "—"}
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(item)}
                          className="cursor-pointer"
                          title="Click to toggle publish status"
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
                            onClick={() => openEditModal(item)}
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
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                {editingItem ? "Edit" : "Add"}{" "}
                {activeTab === "achievement" ? "Achievement" : "Activity"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePost} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={postForm.title}
                  onChange={(e) =>
                    setPostForm({ ...postForm, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Category
                  </label>
                  <FormSelect
                    value={postForm.category}
                    onChange={(val) =>
                      setPostForm({ ...postForm, category: val })
                    }
                    options={categoryOptions}
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={postForm.eventDate}
                    onChange={(e) =>
                      setPostForm({ ...postForm, eventDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {activeTab === "achievement" && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Award / Metric Badge
                  </label>
                  <input
                    type="text"
                    value={postForm.metricBadge}
                    onChange={(e) =>
                      setPostForm({ ...postForm, metricBadge: e.target.value })
                    }
                    placeholder="Enter badge"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={postForm.summary}
                  onChange={(e) =>
                    setPostForm({ ...postForm, summary: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Full Details
                </label>
                <textarea
                  rows={3}
                  value={postForm.content}
                  onChange={(e) =>
                    setPostForm({ ...postForm, content: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Cover Image (optional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Image URL or upload"
                    value={postForm.imageUrl}
                    onChange={(e) =>
                      setPostForm({ ...postForm, imageUrl: e.target.value })
                    }
                    className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-bold text-slate-700">
                  Publish on client page
                </span>
                <Switch
                  checked={postForm.isPublished}
                  onCheckedChange={(checked) =>
                    setPostForm({ ...postForm, isPublished: checked })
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

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Item</h3>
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
