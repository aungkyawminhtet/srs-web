"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  useCreateScheduleMutation,
  useDeleteScheduleMutation,
  useProgramsQuery,
  useSchedulesQuery,
  useTutorsQuery,
  useUpdateScheduleMutation,
} from "@/hooks/api";
import type { ScheduleItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import {
  createBlankScheduleForm,
  extractScheduleRefId,
  parseTimeToHours,
  SCHEDULE_DAYS,
  type ScheduleFormState,
} from "@/constants/admin/scheduling";
import { SchedulingHeader } from "./(components)/Header";
import { SchedulingSummaryStats } from "./(components)/SummaryStats";
import { WeeklyTimetableView } from "./(components)/WeeklyTimetableView";
import { SchedulesTable } from "./(components)/SchedulesTable";
import {
  ScheduleDeleteModal,
  ScheduleFormModal,
} from "./(components)/ScheduleModals";

export default function AdminSchedulingPage() {
  const { data: dbSchedules, isLoading } = useSchedulesQuery({ all: "true" });
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });
  const { data: dbTutors } = useTutorsQuery({ all: "true" });

  const createMutation = useCreateScheduleMutation();
  const updateMutation = useUpdateScheduleMutation();
  const deleteMutation = useDeleteScheduleMutation();

  const [viewMode, setViewMode] = useState<"table" | "timetable">("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [deletingItem, setDeletingItem] = useState<ScheduleItem | null>(null);

  const [formState, setFormState] = useState<ScheduleFormState>(
    createBlankScheduleForm
  );

  const schedules: ScheduleItem[] = dbSchedules ?? [];
  const programs = dbPrograms ?? [];
  const tutors = dbTutors ?? [];

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const openCreateModal = () => {
    setFormError(null);
    setModalMode("create");
    setFormState(createBlankScheduleForm());
    setIsModalOpen(true);
  };

  const openEditModal = (item: ScheduleItem) => {
    setFormError(null);
    setModalMode("edit");
    setFormState({
      id: item._id,
      programId: extractScheduleRefId(item.programId),
      courseCode: item.courseCode || "",
      courseTitle: item.courseTitle || "",
      tutorId: extractScheduleRefId(item.tutorId),
      tutorName: item.tutorName || "",
      dayIndex: item.dayIndex || 1,
      startTime: item.startTime || "10:00",
      endTime: item.endTime || "11:30",
      section: item.section || "SEC-1",
      teachingType: item.teachingType || "LECT",
      buildingRoom: item.buildingRoom || "Online Classroom",
      status: item.status || "scheduled",
    });
    setIsModalOpen(true);
  };

  const handleProgramChange = (progId: string) => {
    if (!progId || progId === "none") {
      setFormState((prev) => ({ ...prev, programId: "" }));
      return;
    }
    const prog = programs.find((p) => p._id === progId);
    if (!prog) return;

    const derivedCode =
      prog.title.match(/^\d{5,8}/)?.[0] ||
      prog.title
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .split(/\s+/)
        .map((w) => w.slice(0, 2).toUpperCase())
        .join("")
        .slice(0, 6) ||
      "COURSE";

    const connectedTutorId =
      extractScheduleRefId(prog.tutorId) ||
      extractScheduleRefId((prog.instructorIds || [])[0]);
    const matchedTutor =
      tutors.find((t) => t._id === connectedTutorId) ||
      tutors.find((t) =>
        (t.programIds || []).some(
          (pid) => extractScheduleRefId(pid) === prog._id
        )
      );

    setFormState((prev) => ({
      ...prev,
      programId: prog._id,
      courseTitle: prog.title,
      courseCode: prev.courseCode || derivedCode,
      tutorId: matchedTutor?._id || prev.tutorId,
      tutorName: matchedTutor?.name || prog.tutorName || prev.tutorName,
    }));
  };

  const handleTutorChange = (tutorId: string) => {
    if (!tutorId || tutorId === "none") {
      setFormState((prev) => ({ ...prev, tutorId: "", tutorName: "" }));
      return;
    }
    const tutor = tutors.find((t) => t._id === tutorId);
    setFormState((prev) => ({
      ...prev,
      tutorId: tutor?._id || "",
      tutorName: tutor?.name || "",
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.courseTitle.trim()) {
      setFormError("Please select a Program or enter a Course Title.");
      return;
    }

    const startH = parseTimeToHours(formState.startTime);
    const endH = parseTimeToHours(formState.endTime);
    if (endH <= startH) {
      setFormError("End time must be later than start time.");
      return;
    }

    setFormError(null);
    const dayObj =
      SCHEDULE_DAYS.find((d) => d.index === Number(formState.dayIndex)) ||
      SCHEDULE_DAYS[0];

    const payload = {
      programId: formState.programId || undefined,
      tutorId: formState.tutorId || undefined,
      courseCode: formState.courseCode.trim().toUpperCase() || "COURSE",
      courseTitle: formState.courseTitle.trim(),
      tutorName: formState.tutorName.trim() || "Academic Mentor",
      dayIndex: dayObj.index,
      dayLabel: dayObj.short,
      startTime: formState.startTime.trim(),
      endTime: formState.endTime.trim(),
      startHour: Number(startH.toFixed(2)),
      durationHours: Number(Math.max(0.5, endH - startH).toFixed(2)),
      section: formState.section.trim() || "SEC-1",
      teachingType: formState.teachingType,
      buildingRoom: formState.buildingRoom.trim() || "Online Classroom",
      status: formState.status,
    };

    try {
      if (modalMode === "edit" && formState.id) {
        await updateMutation.mutateAsync({ id: formState.id, payload });
        showNotice(`Updated schedule for "${payload.courseTitle}".`);
      } else {
        await createMutation.mutateAsync(payload);
        showNotice(`Scheduled "${payload.courseTitle}" on ${dayObj.full}.`);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save schedule."
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem._id);
      showNotice(`Deleted schedule "${deletingItem.courseTitle}".`);
      setDeletingItem(null);
    } catch (err: unknown) {
      showNotice(
        err instanceof Error ? err.message : "Failed to delete schedule."
      );
    }
  };

  const filteredSchedules = useMemo(() => {
    return schedules.filter((item) => {
      if (dayFilter !== "all" && String(item.dayIndex) !== dayFilter) {
        return false;
      }
      if (programFilter !== "all") {
        const pid = extractScheduleRefId(item.programId);
        if (pid !== programFilter && item.courseTitle !== programFilter) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (item.courseTitle || "").toLowerCase().includes(q) ||
          (item.courseCode || "").toLowerCase().includes(q) ||
          (item.tutorName || "").toLowerCase().includes(q) ||
          (item.buildingRoom || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [schedules, dayFilter, programFilter, searchQuery]);

  const pagination = usePagination(filteredSchedules, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    dayFilter !== "all" ||
    programFilter !== "all";
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const uniqueProgramsCount = new Set(
    schedules.map((s) => extractScheduleRefId(s.programId) || s.courseTitle)
  ).size;
  const uniqueInstructorsCount = new Set(
    schedules.map((s) => s.tutorName).filter(Boolean)
  ).size;
  const totalWeeklyHours = schedules
    .reduce((acc, s) => acc + (Number(s.durationHours) || 1.5), 0)
    .toFixed(1);

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <SchedulingHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onCreateClick={openCreateModal}
      />

      <SchedulingSummaryStats
        totalSchedules={schedules.length}
        uniqueProgramsCount={uniqueProgramsCount}
        uniqueInstructorsCount={uniqueInstructorsCount}
        totalWeeklyHours={totalWeeklyHours}
      />

      {viewMode === "timetable" ? (
        <WeeklyTimetableView schedules={filteredSchedules} />
      ) : (
        <SchedulesTable
          isLoading={isLoading}
          items={pagination.pageItems}
          programs={programs}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          dayFilter={dayFilter}
          onDayFilterChange={setDayFilter}
          programFilter={programFilter}
          onProgramFilterChange={setProgramFilter}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={() => {
            setSearchQuery("");
            setDayFilter("all");
            setProgramFilter("all");
          }}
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

      <ScheduleFormModal
        isOpen={isModalOpen}
        mode={modalMode}
        formState={formState}
        onFormChange={setFormState}
        programs={programs}
        tutors={tutors}
        onProgramChange={handleProgramChange}
        onTutorChange={handleTutorChange}
        formError={formError}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />

      <ScheduleDeleteModal
        item={deletingItem}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
