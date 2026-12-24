"use client";

import React, { useMemo, useState } from "react";
import { usePagination } from "@/hooks/usePagination";
import { SITE_PAGES } from "@/constants/admin/website";
import { WebsiteHeader } from "./(components)/Header";
import { WebsiteSummaryStats } from "./(components)/SummaryStats";
import { WebsitePagesTable } from "./(components)/WebsitePagesTable";

export default function AdminWebsiteContentPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("all");

  const filteredPages = useMemo(() => {
    return SITE_PAGES.filter((p) => {
      if (stateFilter !== "all" && p.state !== stateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.route.toLowerCase().includes(q) ||
          p.editedBy.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, stateFilter]);

  const pagination = usePagination(filteredPages, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || stateFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      <WebsiteHeader />

      <WebsiteSummaryStats
        totalCount={SITE_PAGES.length}
        publishedCount={SITE_PAGES.filter((p) => p.state === "Published").length}
        inReviewCount={SITE_PAGES.filter((p) => p.state !== "Published").length}
      />

      <WebsitePagesTable
        items={pagination.pageItems}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        stateFilter={stateFilter}
        onStateFilterChange={setStateFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setStateFilter("all");
        }}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
