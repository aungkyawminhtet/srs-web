"use client";

import React, { useMemo, useState } from "react";
import { useActivitiesQuery } from "@/hooks/api";
import type { ActivityLogItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import {
  ACTIVITY_CSV_HEADERS,
  ACTIVITY_NEGATIVE_RESULTS,
  ACTIVITY_POSITIVE_RESULTS,
} from "@/constants/admin/activity";
import { ActivityHeader } from "./(components)/Header";
import { ActivitySummaryStats } from "./(components)/SummaryStats";
import { ActivityTable } from "./(components)/ActivityTable";
import { ActivityEventModal } from "./(components)/ActivityEventModal";

export default function AdminActivityHistoryPage() {
  const { data: activities, isLoading } = useActivitiesQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [resultFilter, setResultFilter] = useState("all");
  const [viewingEvent, setViewingEvent] = useState<ActivityLogItem | null>(
    null
  );

  const items = useMemo(() => activities ?? [], [activities]);

  const filteredEvents = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (resultFilter !== "all" && item.result !== resultFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.event.toLowerCase().includes(q) ||
          item.record.toLowerCase().includes(q) ||
          item.actorName.toLowerCase().includes(q) ||
          item.eventCode.toLowerCase().includes(q) ||
          item.details.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, searchQuery, categoryFilter, resultFilter]);

  const pagination = usePagination(filteredEvents, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== "all" ||
    resultFilter !== "all";

  const handleExportCsv = () => {
    if (filteredEvents.length === 0) return;
    const rows = filteredEvents.map((e) => [
      e.eventCode,
      new Date(e.createdAt).toLocaleString(),
      e.event,
      e.record,
      e.actorName,
      e.actorRole,
      e.category,
      e.result,
      e.details,
    ]);
    const csv = [ACTIVITY_CSV_HEADERS, ...rows]
      .map((r) =>
        r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <ActivityHeader
        canExport={filteredEvents.length > 0}
        onExport={handleExportCsv}
      />

      <ActivitySummaryStats
        totalCount={items.length}
        positiveCount={
          items.filter((e) => ACTIVITY_POSITIVE_RESULTS.includes(e.result))
            .length
        }
        negativeCount={
          items.filter((e) => ACTIVITY_NEGATIVE_RESULTS.includes(e.result))
            .length
        }
      />

      <ActivityTable
        isLoading={isLoading}
        items={pagination.pageItems}
        filteredCount={filteredEvents.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        resultFilter={resultFilter}
        onResultFilterChange={setResultFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setCategoryFilter("all");
          setResultFilter("all");
        }}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />

      <ActivityEventModal
        event={viewingEvent}
        onClose={() => setViewingEvent(null)}
      />
    </div>
  );
}
