"use client";

import React, { useState } from "react";
import { useLibraryQuery, useToggleSaveLibraryMutation } from "@/hooks/api";
import { LibraryHeader } from "./(components)/LibraryHeader";
import {
  LibraryResourcesTable,
  type ExtendedLibraryItem,
} from "./(components)/LibraryResourcesTable";

export default function LearningLibraryPage() {
  const { data: serverItems, isLoading } = useLibraryQuery();
  const toggleSaveMutation = useToggleSaveLibraryMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const items: ExtendedLibraryItem[] = serverItems ?? [];

  const filtered = items.filter((item) => {
    const fileType = item.fileType || item.type || "document";
    const isSaved = Boolean(item.isSaved || item.isSavedByUser);

    if (typeFilter === "saved") {
      if (!isSaved) return false;
    } else if (typeFilter !== "all" && fileType !== typeFilter) {
      return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.courseTitle || item.course || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-12 font-sans">
      <LibraryHeader />

      <LibraryResourcesTable
        items={filtered}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        onToggleSave={(id) => toggleSaveMutation.mutate(id)}
      />
    </div>
  );
}
