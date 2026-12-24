"use client";

import React, { useCallback, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { ProgramItem, ScheduleItem } from "@/lib/api/types";
import {
  useSchedulesQuery,
  useCreateScheduleMutation,
  useUpdateScheduleMutation,
  useDeleteScheduleMutation,
  useTutorsQuery,
  useProgramsQuery,
  useSubjectsQuery,
} from "@/hooks/api";
import {
  DAYS_OPTIONS,
  LESSON_DEFAULTS,
  createDefaultLessonForm,
  type CreateLessonFormState,
} from "@/constants/admin/lessons";
import { LessonsHeader } from "./(components)/LessonsHeader";
import { LessonsSummaryStats } from "./(components)/LessonsSummaryStats";
import { LessonsTable } from "./(components)/LessonsTable";
import {
  CreateLessonModal,
  DeleteLessonModal,
  EditLessonModal,
  ViewLessonModal,
} from "./(components)/LessonModals";

const parseHour = (
  timeStr: string,
  fallback: number = LESSON_DEFAULTS.fallbackHour,
): number => {
  const hr = parseInt(timeStr.split(":")[0], 10);
  return Number.isNaN(hr) ? fallback : hr;
};

const computeDuration = (start: string, end: string): number => {
  const [sH, sM = 0] = start.split(":").map(Number);
  const [eH, eM = 0] = end.split(":").map(Number);
  if (Number.isNaN(sH) || Number.isNaN(eH)) {
    return LESSON_DEFAULTS.fallbackDurationHours;
  }
  const diff = eH + eM / 60 - (sH + sM / 60);
  return diff > 0 ? Number(diff.toFixed(2)) : 1;
};

export default function AdminLessonsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: dbLessons, isLoading } = useSchedulesQuery();
  const { data: dbTutors } = useTutorsQuery({ all: "true" });
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });
  const { data: dbSubjects } = useSubjectsQuery();
  const createMutation = useCreateScheduleMutation();
  const updateMutation = useUpdateScheduleMutation();
  const deleteMutation = useDeleteScheduleMutation();

  const lessons: ScheduleItem[] = useMemo(() => dbLessons ?? [], [dbLessons]);

  const resolveProgramCode = useCallback(
    (prog: ProgramItem) => {
      const sid =
        typeof prog.subjectId === "object"
          ? prog.subjectId?._id
          : prog.subjectId;
      const subj = (dbSubjects ?? []).find(
        (s) =>
          (sid && s._id === sid) ||
          (prog.subject &&
            (s.name || s.title || "").toLowerCase() ===
              prog.subject.toLowerCase()),
      );
      if (subj?.code) return subj.code.toUpperCase();
      const words = prog.title
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      const prefix =
        words.length >= 2
          ? words
              .slice(0, 3)
              .map((w) => w[0])
              .join("")
              .toUpperCase()
          : (words[0] || LESSON_DEFAULTS.fallbackCodePrefix)
              .slice(0, 4)
              .toUpperCase();
      return `${prefix}-101`;
    },
    [dbSubjects],
  );

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateLessonFormState>(
    createDefaultLessonForm,
  );

  const handleSelectProgramForCreate = (programId: string) => {
    if (!programId) {
      setCreateForm((prev) => ({ ...prev, programId: "" }));
      return;
    }
    const prog = (dbPrograms ?? []).find((p) => p._id === programId);
    if (!prog) return;
    setCreateForm((prev) => ({
      ...prev,
      programId: prog._id,
      courseCode: resolveProgramCode(prog),
      courseTitle: prog.title,
      tutorName: prog.tutorName || prev.tutorName,
      section: prog.format || prev.section,
    }));
  };

  const [viewingLesson, setViewingLesson] = useState<ScheduleItem | null>(null);
  const [editingLesson, setEditingLesson] = useState<ScheduleItem | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<ScheduleItem | null>(
    null,
  );

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const getDayName = useCallback((dayIndex?: number, fallback?: string) => {
    const found = DAYS_OPTIONS.find((d) => d.index === dayIndex);
    return found ? found.label : fallback || DAYS_OPTIONS[0].label;
  }, []);

  const filteredLessons = useMemo(() => {
    return lessons.filter((item) => {
      if (dayFilter !== "all" && String(item.dayIndex || 1) !== dayFilter) {
        return false;
      }
      if (typeFilter !== "all" && item.teachingType !== typeFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.courseCode.toLowerCase().includes(q) ||
          item.courseTitle.toLowerCase().includes(q) ||
          (item.tutorName || "").toLowerCase().includes(q) ||
          (item.buildingRoom || "").toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [lessons, dayFilter, typeFilter, searchQuery]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.courseCode.trim() || !createForm.courseTitle.trim()) {
      setFormError("Course code and lesson title are required.");
      return;
    }

    setFormError(null);
    const dayObj =
      DAYS_OPTIONS.find((d) => d.index === Number(createForm.dayIndex)) ||
      DAYS_OPTIONS[0];

    try {
      await createMutation.mutateAsync({
        ...(createForm.programId ? { programId: createForm.programId } : {}),
        courseCode: createForm.courseCode.trim(),
        courseTitle: createForm.courseTitle.trim(),
        dayIndex: dayObj.index,
        dayLabel: dayObj.short,
        startTime: createForm.startTime,
        endTime: createForm.endTime,
        startHour: parseHour(createForm.startTime),
        durationHours: computeDuration(
          createForm.startTime,
          createForm.endTime,
        ),
        section: createForm.section.trim() || LESSON_DEFAULTS.fallbackSection,
        teachingType: createForm.teachingType,
        buildingRoom:
          createForm.buildingRoom.trim() || LESSON_DEFAULTS.fallbackRoom,
        tutorName:
          createForm.tutorName.trim() || LESSON_DEFAULTS.fallbackTutorName,
      });

      showNotice(`Lesson "${createForm.courseTitle}" created.`);
      setIsCreateOpen(false);
      setCreateForm(createDefaultLessonForm());
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create lesson.",
      );
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;

    setFormError(null);
    const dayObj =
      DAYS_OPTIONS.find(
        (d) => d.index === Number(editingLesson.dayIndex || 1),
      ) || DAYS_OPTIONS[0];

    try {
      await updateMutation.mutateAsync({
        id: editingLesson._id,
        payload: {
          courseCode: editingLesson.courseCode.trim(),
          courseTitle: editingLesson.courseTitle.trim(),
          dayIndex: dayObj.index,
          dayLabel: dayObj.short,
          startTime: editingLesson.startTime,
          endTime: editingLesson.endTime,
          startHour: parseHour(editingLesson.startTime),
          durationHours: computeDuration(
            editingLesson.startTime,
            editingLesson.endTime,
          ),
          section: editingLesson.section,
          teachingType: editingLesson.teachingType === "LAB" ? "LAB" : "LECT",
          buildingRoom: editingLesson.buildingRoom,
          tutorName: editingLesson.tutorName,
        },
      });

      showNotice(`Lesson "${editingLesson.courseTitle}" updated.`);
      setEditingLesson(null);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to update lesson.",
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingLesson) return;
    try {
      await deleteMutation.mutateAsync(deletingLesson._id);
      showNotice(`Lesson "${deletingLesson.courseTitle}" deleted.`);
      setDeletingLesson(null);
    } catch (err: unknown) {
      alert(
        "Failed to delete lesson: " +
          (err instanceof Error ? err.message : "Unknown error"),
      );
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <LessonsHeader
        onCreate={() => {
          setFormError(null);
          setIsCreateOpen(true);
        }}
      />

      <LessonsSummaryStats lessons={lessons} />

      <LessonsTable
        lessons={filteredLessons}
        totalLessonsCount={lessons.length}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dayFilter={dayFilter}
        onDayFilterChange={setDayFilter}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        getDayName={getDayName}
        onEdit={(item) => {
          setFormError(null);
          setEditingLesson({
            ...item,
            dayIndex: item.dayIndex || 1,
          });
        }}
        onDelete={setDeletingLesson}
      />

      <CreateLessonModal
        open={isCreateOpen}
        createForm={createForm}
        setCreateForm={setCreateForm}
        programs={dbPrograms ?? []}
        tutors={dbTutors ?? []}
        formError={formError}
        isSaving={isSaving}
        resolveProgramCode={resolveProgramCode}
        onSelectProgram={handleSelectProgramForCreate}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateSubmit}
      />

      <ViewLessonModal
        lesson={viewingLesson}
        getDayName={getDayName}
        onClose={() => setViewingLesson(null)}
      />

      <EditLessonModal
        editingLesson={editingLesson}
        setEditingLesson={setEditingLesson}
        formError={formError}
        isSaving={isSaving}
        onClose={() => setEditingLesson(null)}
        onSubmit={handleEditSubmit}
      />

      <DeleteLessonModal
        lesson={deletingLesson}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingLesson(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
