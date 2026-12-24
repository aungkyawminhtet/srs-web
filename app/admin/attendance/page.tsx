"use client";

import React, { useMemo, useState } from "react";
import { useAllEnrollmentsQuery } from "@/hooks/api";
import { usePagination } from "@/hooks/usePagination";
import {
  ATTENDANCE_CSV_HEADERS,
  mapEnrollmentToAttendanceRow,
  type LearnerAttendanceRow,
} from "@/constants/admin/attendance";
import { AttendanceHeader } from "./(components)/Header";
import { AttendanceSummaryStats } from "./(components)/SummaryStats";
import { AttendanceTable } from "./(components)/AttendanceTable";
import { LearnerProgressModal } from "./(components)/LearnerProgressModal";

export default function AdminAttendancePage() {
  const { data: enrollments, isLoading } = useAllEnrollmentsQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reportFilter, setReportFilter] = useState("all");
  const [viewingLearner, setViewingLearner] =
    useState<LearnerAttendanceRow | null>(null);

  const learners = useMemo(
    () => (enrollments ?? []).map(mapEnrollmentToAttendanceRow),
    [enrollments]
  );

  const programOptions = useMemo(
    () => [
      { value: "all", label: "All Programs" },
      ...Array.from(new Set(learners.map((l) => l.program))).map((p) => ({
        value: p,
        label: p,
      })),
    ],
    [learners]
  );

  const filteredLearners = useMemo(() => {
    return learners.filter((item) => {
      if (programFilter !== "all" && item.program !== programFilter) {
        return false;
      }
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (reportFilter !== "all" && item.report !== reportFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.program.toLowerCase().includes(q) ||
          item.tutor.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [learners, searchQuery, programFilter, statusFilter, reportFilter]);

  const pagination = usePagination(filteredLearners, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    programFilter !== "all" ||
    statusFilter !== "all" ||
    reportFilter !== "all";

  const averageAttendancePercent = useMemo(() => {
    if (learners.length === 0) return 0;
    const sum = learners.reduce((acc, item) => acc + item.progressPercent, 0);
    return Math.round(sum / learners.length);
  }, [learners]);

  const lessonNotesCompletePercent = useMemo(() => {
    if (learners.length === 0) return 0;
    const withNotes = learners.filter(
      (item) => item.completedLessons > 0 || item.report === "Shared"
    ).length;
    return Math.round((withNotes / learners.length) * 100);
  }, [learners]);

  const handleExportCsv = () => {
    if (filteredLearners.length === 0) return;
    const rows = filteredLearners.map((row) => [
      row._id,
      row.name,
      row.email,
      row.program,
      row.tutor,
      row.attendance,
      String(row.progressPercent),
      row.practice,
      row.report,
      row.status,
      row.note,
    ]);
    const csv = [ATTENDANCE_CSV_HEADERS, ...rows]
      .map((r) =>
        r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-progress-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <AttendanceHeader
        canExport={filteredLearners.length > 0}
        onExport={handleExportCsv}
      />

      <AttendanceSummaryStats
        averageAttendancePercent={averageAttendancePercent}
        lessonNotesCompletePercent={lessonNotesCompletePercent}
        reportsSharedCount={learners.filter((l) => l.report === "Shared").length}
        reportsOverdueCount={
          learners.filter((l) => l.report === "Overdue").length
        }
      />

      <AttendanceTable
        isLoading={isLoading}
        items={pagination.pageItems}
        programOptions={programOptions}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        programFilter={programFilter}
        onProgramFilterChange={setProgramFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        reportFilter={reportFilter}
        onReportFilterChange={setReportFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setProgramFilter("all");
          setStatusFilter("all");
          setReportFilter("all");
        }}
        onQuickView={setViewingLearner}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />

      <LearnerProgressModal
        learner={viewingLearner}
        onClose={() => setViewingLearner(null)}
      />
    </div>
  );
}
