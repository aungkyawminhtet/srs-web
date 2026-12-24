"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  useCreatePlatformPostMutation,
  useDeletePlatformPostMutation,
  usePlatformPostsQuery,
  useSiteContactQuery,
  useUpdatePlatformPostMutation,
  useUpdateSiteContactMutation,
  useUploadMutation,
} from "@/hooks/api";
import type { PlatformPostItem, SiteContactInfo } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import {
  ACHIEVEMENT_CATEGORIES,
  ACTIVITY_CATEGORIES,
  createDefaultPlatformPostForm,
  DEFAULT_PLATFORM_SITE_CONTACT,
  type PlatformActivityTab,
} from "@/constants/admin/platform-activities";
import { PlatformActivitiesHeader } from "./(components)/Header";
import { PlatformTabNavigation } from "./(components)/TabNavigation";
import { SiteContactForm } from "./(components)/SiteContactForm";
import { PlatformPostsTable } from "./(components)/PlatformPostsTable";
import {
  PlatformPostDeleteModal,
  PlatformPostFormModal,
} from "./(components)/PlatformPostModals";

export default function AdminPlatformActivitiesPage() {
  const [activeTab, setActiveTab] = useState<PlatformActivityTab>("activity");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const { data: allActivities, isLoading: loadingActivities } =
    usePlatformPostsQuery({ type: "activity" });
  const { data: allAchievements, isLoading: loadingAchievements } =
    usePlatformPostsQuery({ type: "achievement" });
  const { data: contactData, isLoading: loadingContact } =
    useSiteContactQuery();

  const createMutation = useCreatePlatformPostMutation();
  const updateMutation = useUpdatePlatformPostMutation();
  const deleteMutation = useDeletePlatformPostMutation();
  const updateContactMutation = useUpdateSiteContactMutation();
  const uploadMutation = useUploadMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PlatformPostItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<PlatformPostItem | null>(
    null
  );

  const [postForm, setPostForm] = useState(() =>
    createDefaultPlatformPostForm("activity")
  );

  const [contactForm, setContactForm] = useState<SiteContactInfo>(
    DEFAULT_PLATFORM_SITE_CONTACT
  );

  useEffect(() => {
    if (contactData) {
      setContactForm({
        email: contactData.email || DEFAULT_PLATFORM_SITE_CONTACT.email,
        phone: contactData.phone || DEFAULT_PLATFORM_SITE_CONTACT.phone,
        address: contactData.address || DEFAULT_PLATFORM_SITE_CONTACT.address,
        officeHours:
          contactData.officeHours || DEFAULT_PLATFORM_SITE_CONTACT.officeHours,
        facebookUrl:
          contactData.facebookUrl ?? DEFAULT_PLATFORM_SITE_CONTACT.facebookUrl,
        telegramUrl:
          contactData.telegramUrl ?? DEFAULT_PLATFORM_SITE_CONTACT.telegramUrl,
        youtubeUrl:
          contactData.youtubeUrl ?? DEFAULT_PLATFORM_SITE_CONTACT.youtubeUrl,
        tiktokUrl:
          contactData.tiktokUrl ?? DEFAULT_PLATFORM_SITE_CONTACT.tiktokUrl,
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
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all";

  const openCreateModal = () => {
    setEditingItem(null);
    setPostForm(createDefaultPlatformPostForm(activeTab));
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

      <PlatformActivitiesHeader
        activeTab={activeTab}
        onCreateClick={openCreateModal}
      />

      <PlatformTabNavigation
        activeTab={activeTab}
        activitiesCount={(allActivities ?? []).length}
        achievementsCount={(allAchievements ?? []).length}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setSearchQuery("");
          setStatusFilter("all");
        }}
      />

      {activeTab === "contact" ? (
        <SiteContactForm
          isLoading={loadingContact}
          contactForm={contactForm}
          onChange={setContactForm}
          isSaving={updateContactMutation.isPending}
          onSubmit={handleSaveContact}
        />
      ) : (
        <PlatformPostsTable
          activeTab={activeTab}
          isLoading={isLoading}
          items={pagination.pageItems}
          filteredCount={filtered.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={() => {
            setSearchQuery("");
            setStatusFilter("all");
          }}
          onTogglePublish={handleTogglePublish}
          onEdit={openEditModal}
          onDelete={setDeletingItem}
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      )}

      <PlatformPostFormModal
        isOpen={isModalOpen}
        isEditing={Boolean(editingItem)}
        activeTab={activeTab}
        form={postForm}
        onChange={setPostForm}
        categoryOptions={categoryOptions}
        onUploadImage={handleUploadImage}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSavePost}
      />

      <PlatformPostDeleteModal
        item={deletingItem}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
