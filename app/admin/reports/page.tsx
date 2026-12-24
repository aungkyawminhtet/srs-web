"use client";

import React, { useMemo, useState } from "react";
import { usePagination } from "@/hooks/usePagination";
import { DEFAULT_SAVED_REPORTS } from "@/constants/admin/reports";
import { ReportsHeader } from "./(components)/Header";
import { ReportsSummaryStats } from "./(components)/SummaryStats";
import { ReportChartsGrid } from "./(components)/ReportChartsGrid";
import { SavedReportsTable } from "./(components)/SavedReportsTable";

export default function AdminReportsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");

  const filteredReports = useMemo(() => {
    return DEFAULT_SAVED_REPORTS.filter((r) => {
      if (programFilter !== "all" && r.program !== programFilter) return false;
      if (ownerFilter !== "all" && r.owner !== ownerFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.sub.toLowerCase().includes(q) ||
          r.owner.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, programFilter, ownerFilter]);

  const pagination = usePagination(filteredReports, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    programFilter !== "all" ||
    ownerFilter !== "all";

  const handleExportCsv = () => {
    const headers = ["ID", "Name", "Scope", "Period", "Owner", "Program", "State"];
    const rows = filteredReports.map((r) => [
      r.id,
      r.name,
      r.sub,
      r.period,
      r.owner,
      r.program,
      r.state,
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reports-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <ReportsHeader onExport={handleExportCsv} />
      <ReportsSummaryStats />
      <ReportChartsGrid />
      <SavedReportsTable
        items={pagination.pageItems}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        programFilter={programFilter}
        onProgramFilterChange={setProgramFilter}
        ownerFilter={ownerFilter}
        onOwnerFilterChange={setOwnerFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setProgramFilter("all");
          setOwnerFilter("all");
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
