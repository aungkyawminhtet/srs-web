"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  CheckCircle2,
  X,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  User,
  AlertTriangle,
  Loader2,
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
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { ScheduleItem } from "@/lib/api/types";
import {
  useSchedulesQuery,
  useCreateScheduleMutation,
  useUpdateScheduleMutation,
  useDeleteScheduleMutation,
  useTutorsQuery,
  useProgramsQuery,
  useSubjectsQuery,
} from "@/hooks/api";

const DAYS_OPTIONS = [
  { index: 1, label: "Monday", short: "Mo 16 Nov" },
  { index: 2, label: "Tuesday", short: "Tu 17 Nov" },
  { index: 3, label: "Wednesday", short: "We 18 Nov" },
  { index: 4, label: "Thursday", short: "Th 19 Nov" },
  { index: 5, label: "Friday", short: "Fr 20 Nov" },
  { index: 6, label: "Saturday", short: "Sa 21 Nov" },
  { index: 7, label: "Sunday", short: "Su 22 Nov" },
];

const parseHour = (timeStr: string, fallback = 9): number => {
  const hr = parseInt(timeStr.split(":")[0], 10);
  return Number.isNaN(hr) ? fallback : hr;
};

const computeDuration = (start: string, end: string): number => {
  const [sH, sM = 0] = start.split(":").map(Number);
  const [eH, eM = 0] = end.split(":").map(Number);
  if (Number.isNaN(sH) || Number.isNaN(eH)) return 2;
  const diff = eH + eM / 60 - (sH + sM / 60);
  return diff > 0 ? Number(diff.toFixed(2)) : 1;
};

export default function AdminLessonsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live Database Queries & Mutations
  const { data: dbLessons, isLoading } = useSchedulesQuery();
  const { data: dbTutors } = useTutorsQuery({ all: "true" });
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });
  const { data: dbSubjects } = useSubjectsQuery();
  const createMutation = useCreateScheduleMutation();
  const updateMutation = useUpdateScheduleMutation();
  const deleteMutation = useDeleteScheduleMutation();

  const lessons: ScheduleItem[] = dbLessons ?? [];

  const resolveProgramCode = (prog: NonNullable<typeof dbPrograms>[number]) => {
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
        : (words[0] || "CRS").slice(0, 4).toUpperCase();
    return `${prefix}-101`;
  };

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    programId: "",
    courseCode: "",
    courseTitle: "",
    dayIndex: 1,
    startTime: "",
    endTime: "",
    section: "",
    teachingType: "LECT" as "LECT" | "LAB",
    buildingRoom: "",
    tutorName: "",
  });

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

  const getDayName = (dayIndex?: number, fallback?: string) => {
    const found = DAYS_OPTIONS.find((d) => d.index === dayIndex);
    return found ? found.label : fallback || "Monday";
  };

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

  // --- CREATE ---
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
        startHour: parseHour(createForm.startTime, 9),
        durationHours: computeDuration(
          createForm.startTime,
          createForm.endTime,
        ),
        section: createForm.section.trim() || "1",
        teachingType: createForm.teachingType,
        buildingRoom: createForm.buildingRoom.trim() || "Online Room",
        tutorName: createForm.tutorName.trim() || "Academic Tutor",
      });

      showNotice(`Lesson "${createForm.courseTitle}" created.`);
      setIsCreateOpen(false);
      setCreateForm({
        programId: "",
        courseCode: "",
        courseTitle: "",
        dayIndex: 1,
        startTime: "",
        endTime: "",
        section: "",
        teachingType: "LECT",
        buildingRoom: "",
        tutorName: "",
      });
    } catch (err: any) {
      setFormError(err.message || "Failed to create lesson.");
    }
  };

  // --- EDIT ---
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
          startHour: parseHour(editingLesson.startTime, 9),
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
    } catch (err: any) {
      setFormError(err.message || "Failed to update lesson.");
    }
  };

  // --- DELETE ---
  const handleDeleteConfirm = async () => {
    if (!deletingLesson) return;
    try {
      await deleteMutation.mutateAsync(deletingLesson._id);
      showNotice(`Lesson "${deletingLesson.courseTitle}" deleted.`);
      setDeletingLesson(null);
    } catch (err: any) {
      alert("Failed to delete lesson: " + (err.message || "Unknown error"));
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || dayFilter !== "all" || typeFilter !== "all";
  const pagination = usePagination(filteredLessons, 50);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Toast Notice */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Lessons
        </h1>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Lesson</span>
        </button>
      </div>

      {/* 3 Clean Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Lessons
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {lessons.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Lectures
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {lessons.filter((l) => l.teachingType === "LECT").length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Lab / Practical
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {lessons.filter((l) => l.teachingType === "LAB").length}
          </div>
        </div>
      </div>

      {/* Full-Width Lessons Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search code, title, tutor, room..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setDayFilter("all");
            setTypeFilter("all");
          }}
        >
          <FilterSelect
            label="Day"
            value={dayFilter}
            onChange={setDayFilter}
            options={[
              { value: "all", label: "All Days" },
              ...DAYS_OPTIONS.map((d) => ({
                value: String(d.index),
                label: d.label,
              })),
            ]}
          />
          <FilterSelect
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "all", label: "All Types" },
              { value: "LECT", label: "Lecture (LECT)" },
              { value: "LAB", label: "Lab (LAB)" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Lesson
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Day &amp; Time
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Tutor
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Room
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Type
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={`lesson-skel-${idx}`}>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-48 mb-1.5" />
                      <Skeleton className="h-3 w-24" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-28" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Skeleton className="h-7 w-7 rounded-lg" />
                        <Skeleton className="h-7 w-7 rounded-lg" />
                        <Skeleton className="h-7 w-7 rounded-lg" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredLessons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <Calendar className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">
                        {lessons.length === 0
                          ? "No lessons scheduled yet"
                          : "No lessons match your filters"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {lessons.length === 0
                          ? 'Click "Add Lesson" to create a scheduled class session.'
                          : "Try adjusting your search or filter selections."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((item) => (
                  <TableRow
                    key={item._id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">
                        {item.courseTitle}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {item.courseCode} · Sec {item.section}
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-slate-700">
                      <div className="font-semibold">
                        {getDayName(item.dayIndex, item.dayLabel)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.startTime} – {item.endTime}
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 font-medium text-slate-700">
                      {item.tutorName || "—"}
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {item.buildingRoom}
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.teachingType === "LAB"
                            ? "bg-amber-100 text-amber-800 border-amber-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {item.teachingType}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/lessons/${item._id}`}
                          className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setFormError(null);
                            setEditingLesson({
                              ...item,
                              dayIndex: item.dayIndex || 1,
                            });
                          }}
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                          title="Edit Lesson"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingLesson(item)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                          title="Delete Lesson"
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

      {/* --- ADD LESSON MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
              <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                Add Lesson
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Available Courses / Programs
                </label>
                <FormSelect
                  value={createForm.programId}
                  onChange={handleSelectProgramForCreate}
                  options={[
                    { value: "", label: "Select a course (auto-fills code & title)" },
                    ...(dbPrograms ?? []).map((prog) => ({
                      value: prog._id,
                      label: `${prog.title} (${resolveProgramCode(prog)})`,
                    })),
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Course Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.courseCode}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        courseCode: e.target.value,
                      })
                    }
                    placeholder="Enter course code"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Lesson Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.courseTitle}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        courseTitle: e.target.value,
                      })
                    }
                    placeholder="Enter course title"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Day
                  </label>
                  <FormSelect
                    value={String(createForm.dayIndex)}
                    onChange={(val) =>
                      setCreateForm({ ...createForm, dayIndex: Number(val) })
                    }
                    options={DAYS_OPTIONS.map((d) => ({
                      value: String(d.index),
                      label: d.label,
                    }))}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={createForm.startTime}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        startTime: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={createForm.endTime}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, endTime: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Tutor
                  </label>
                  <input
                    type="text"
                    list="tutor-names-list"
                    value={createForm.tutorName}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        tutorName: e.target.value,
                      })
                    }
                    placeholder="Select or type tutor name"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                  <datalist id="tutor-names-list">
                    {(dbTutors ?? []).map((t) => (
                      <option key={t._id} value={t.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Room / Classroom
                  </label>
                  <input
                    type="text"
                    value={createForm.buildingRoom}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        buildingRoom: e.target.value,
                      })
                    }
                    placeholder="Enter room"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Section
                  </label>
                  <input
                    type="text"
                    value={createForm.section}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, section: e.target.value })
                    }
                    placeholder="Enter section"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Type
                  </label>
                  <FormSelect
                    value={createForm.teachingType}
                    onChange={(val) =>
                      setCreateForm({
                        ...createForm,
                        teachingType: val as "LECT" | "LAB",
                      })
                    }
                    options={[
                      { value: "LECT", label: "Lecture (LECT)" },
                      { value: "LAB", label: "Lab / Practical (LAB)" },
                    ]}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Lesson</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- LESSON DETAIL MODAL --- */}
      {viewingLesson && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setViewingLesson(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-bold"
              >
                {viewingLesson.courseCode}
              </Badge>
              <Badge variant="outline" className="text-[11px] font-semibold">
                {viewingLesson.teachingType} · Sec {viewingLesson.section}
              </Badge>
            </div>

            <h3 className="text-xl font-black text-[#0B1E2B] font-display">
              {viewingLesson.courseTitle}
            </h3>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#0A5C4C]" />
                <span>
                  {getDayName(viewingLesson.dayIndex, viewingLesson.dayLabel)}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#0A5C4C]" />
                <span>
                  {viewingLesson.startTime} – {viewingLesson.endTime}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-[#0A5C4C]" />
                <span>Tutor: {viewingLesson.tutorName || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#0A5C4C]" />
                <span>Room: {viewingLesson.buildingRoom}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingLesson(null)}
                className="px-5 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT LESSON MODAL --- */}
      {editingLesson && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
              <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                Edit Lesson
              </h2>
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Course Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingLesson.courseCode}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        courseCode: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Lesson Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingLesson.courseTitle}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        courseTitle: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Day
                  </label>
                  <FormSelect
                    value={String(editingLesson.dayIndex || 1)}
                    onChange={(val) =>
                      setEditingLesson({
                        ...editingLesson,
                        dayIndex: Number(val),
                      })
                    }
                    options={DAYS_OPTIONS.map((d) => ({
                      value: String(d.index),
                      label: d.label,
                    }))}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={editingLesson.startTime}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        startTime: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={editingLesson.endTime}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        endTime: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Tutor
                  </label>
                  <input
                    type="text"
                    value={editingLesson.tutorName || ""}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        tutorName: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Room / Classroom
                  </label>
                  <input
                    type="text"
                    value={editingLesson.buildingRoom}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        buildingRoom: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Section
                  </label>
                  <input
                    type="text"
                    value={editingLesson.section}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        section: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Type
                  </label>
                  <FormSelect
                    value={
                      editingLesson.teachingType === "LAB" ? "LAB" : "LECT"
                    }
                    onChange={(val) =>
                      setEditingLesson({
                        ...editingLesson,
                        teachingType: val as "LECT" | "LAB",
                      })
                    }
                    options={[
                      { value: "LECT", label: "Lecture (LECT)" },
                      { value: "LAB", label: "Lab / Practical (LAB)" },
                    ]}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE LESSON MODAL --- */}
      {deletingLesson && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Delete Lesson
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800">
                {deletingLesson.courseTitle}
              </strong>
              ?
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingLesson(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-60"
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
