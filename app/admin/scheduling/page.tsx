"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Calendar,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Clock,
  Table2,
  CalendarRange,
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
import {
  useSchedulesQuery,
  useCreateScheduleMutation,
  useUpdateScheduleMutation,
  useDeleteScheduleMutation,
  useProgramsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import type { ScheduleItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";

const DAYS = [
  { index: 1, short: "Mon", full: "Monday" },
  { index: 2, short: "Tue", full: "Tuesday" },
  { index: 3, short: "Wed", full: "Wednesday" },
  { index: 4, short: "Thu", full: "Thursday" },
  { index: 5, short: "Fri", full: "Friday" },
  { index: 6, short: "Sat", full: "Saturday" },
  { index: 7, short: "Sun", full: "Sunday" },
];

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

const parseTimeToHours = (timeStr: string): number => {
  const cleaned = String(timeStr || "10:00").replace(".", ":");
  const [hStr, mStr] = cleaned.split(":");
  const h = parseInt(hStr || "10", 10);
  const m = parseInt(mStr || "0", 10);
  return (Number.isNaN(h) ? 10 : h) + (Number.isNaN(m) ? 0 : m / 60);
};

interface ScheduleFormState {
  id?: string;
  programId: string;
  courseCode: string;
  courseTitle: string;
  tutorId: string;
  tutorName: string;
  dayIndex: number;
  startTime: string;
  endTime: string;
  section: string;
  teachingType: "LECT" | "LAB" | "TUTORIAL";
  buildingRoom: string;
  status: "scheduled" | "completed" | "cancelled";
}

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

  const makeBlankForm = (): ScheduleFormState => ({
    programId: "",
    courseCode: "",
    courseTitle: "",
    tutorId: "",
    tutorName: "",
    dayIndex: 1,
    startTime: "10:00",
    endTime: "11:30",
    section: "SEC-1",
    teachingType: "LECT",
    buildingRoom: "Online Classroom A",
    status: "scheduled",
  });

  const [formState, setFormState] = useState<ScheduleFormState>(makeBlankForm);

  const schedules: ScheduleItem[] = dbSchedules ?? [];

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const openCreateModal = () => {
    setFormError(null);
    setModalMode("create");
    setFormState(makeBlankForm());
    setIsModalOpen(true);
  };

  const openEditModal = (item: ScheduleItem) => {
    setFormError(null);
    setModalMode("edit");
    setFormState({
      id: item._id,
      programId: extractId(item.programId),
      courseCode: item.courseCode || "",
      courseTitle: item.courseTitle || "",
      tutorId: extractId(item.tutorId),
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
    const prog = (dbPrograms || []).find((p) => p._id === progId);
    if (!prog) return;

    // Auto-derive code & default connected instructor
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
      extractId(prog.tutorId) || extractId((prog.instructorIds || [])[0]);
    const matchedTutor =
      (dbTutors || []).find((t) => t._id === connectedTutorId) ||
      (dbTutors || []).find((t) =>
        (t.programIds || []).some((pid) => extractId(pid) === prog._id),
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
    const tutor = (dbTutors || []).find((t) => t._id === tutorId);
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
      DAYS.find((d) => d.index === Number(formState.dayIndex)) || DAYS[0];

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
    } catch (err: any) {
      setFormError(err.message || "Failed to save schedule.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem._id);
      showNotice(`Deleted schedule "${deletingItem.courseTitle}".`);
      setDeletingItem(null);
    } catch (err: any) {
      alert("Failed to delete schedule: " + (err.message || "Unknown error"));
    }
  };

  const filteredSchedules = useMemo(() => {
    return schedules.filter((item) => {
      if (dayFilter !== "all" && String(item.dayIndex) !== dayFilter)
        return false;
      if (programFilter !== "all") {
        const pid = extractId(item.programId);
        if (pid !== programFilter && item.courseTitle !== programFilter)
          return false;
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
    schedules.map((s) => extractId(s.programId) || s.courseTitle),
  ).size;
  const uniqueInstructorsCount = new Set(
    schedules.map((s) => s.tutorName).filter(Boolean),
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

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
            Schedule Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create and manage weekly class timetables linked to Programs.
            Enrolled students see their program schedules automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                viewMode === "table"
                  ? "bg-[#0A5C4C] text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timetable")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                viewMode === "timetable"
                  ? "bg-[#0A5C4C] text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5" />
              <span>Timetable</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Class Schedule</span>
          </button>
        </div>
      </div>

      {/* 4 Live Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Scheduled Classes
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            {schedules.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Programs Scheduled
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0A5C4C] mt-1 font-display">
            {uniqueProgramsCount}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Active Instructors
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            {uniqueInstructorsCount}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Weekly Hours
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] mt-1 font-display">
            {totalWeeklyHours}h
          </div>
        </div>
      </div>

      {viewMode === "timetable" ? (
        /* Weekly Timetable Preview (Click any block to Edit) */
        <div className="bg-white dark:bg-[#111f2c] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-2xs overflow-x-auto">
          <div className="min-w-[1000px]">
            <div className="grid grid-cols-[80px_repeat(14,1fr)] border-b border-slate-200 dark:border-slate-700/70 bg-slate-50/70 dark:bg-[#162838] text-[11px] font-bold text-slate-600 dark:text-slate-300 text-center">
              <div className="p-2.5 border-r border-slate-200 dark:border-slate-700/70 font-mono">
                Day
              </div>
              {TIME_SLOTS.map((t) => (
                <div
                  key={t}
                  className="p-2.5 border-r border-slate-200/70 dark:border-slate-700/50 last:border-r-0 font-mono"
                >
                  {t}
                </div>
              ))}
            </div>

            {DAYS.map((day) => {
              const dayBlocks = filteredSchedules.filter(
                (s) => s.dayIndex === day.index,
              );
              return (
                <div
                  key={day.index}
                  className="grid grid-cols-[80px_repeat(14,1fr)] min-h-[64px] border-b border-slate-200 dark:border-slate-700/70 last:border-b-0 relative"
                >
                  <div className="p-2 border-r border-slate-200 dark:border-slate-700/70 bg-slate-50/40 dark:bg-[#142433] flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-200">
                    {day.short}
                  </div>
                  {TIME_SLOTS.map((_, idx) => (
                    <div
                      key={idx}
                      className="border-r border-slate-100 dark:border-slate-700/40 last:border-r-0"
                    />
                  ))}
                  {dayBlocks.map((item) => {
                    const startH =
                      item.startHour ?? parseTimeToHours(item.startTime);
                    const durH = item.durationHours ?? 1.5;
                    const leftPct = ((startH - 8) / 14) * 100;
                    const widthPct = (durH / 14) * 100;

                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => openEditModal(item)}
                        style={{
                          left: `calc(80px + (100% - 80px) * ${leftPct / 100})`,
                          width: `calc((100% - 80px) * ${widthPct / 100})`,
                        }}
                        title={`${item.courseTitle} (${item.startTime}-${item.endTime}) — Click to edit`}
                        className="absolute top-1 bottom-1 rounded-lg p-1.5 bg-[#EAF5F2] hover:bg-[#d7ede7] dark:bg-[#183346] dark:hover:bg-[#1f4259] border border-[#0A5C4C]/35 dark:border-teal-500/40 text-center flex flex-col justify-center cursor-pointer transition-colors overflow-hidden"
                      >
                        <span className="text-[11px] font-black text-[#0A5C4C] dark:text-emerald-300 truncate">
                          {item.courseCode}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {item.courseTitle}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {item.buildingRoom}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <TableToolbar
            search={
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search course, code, instructor, room..."
              />
            }
            showReset={hasActiveFilters}
            onReset={() => {
              setSearchQuery("");
              setDayFilter("all");
              setProgramFilter("all");
            }}
          >
            <FilterSelect
              label="Day"
              value={dayFilter}
              onChange={setDayFilter}
              options={[
                { value: "all", label: "All Days" },
                ...DAYS.map((d) => ({ value: String(d.index), label: d.full })),
              ]}
            />
            <FilterSelect
              label="Program"
              value={programFilter}
              onChange={setProgramFilter}
              options={[
                { value: "all", label: "All Programs" },
                ...(dbPrograms || []).map((p) => ({
                  value: p._id,
                  label: p.title,
                })),
              ]}
            />
          </TableToolbar>

          <div className="overflow-x-auto">
            <Table className="w-full text-left text-xs">
              <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
                <TableRow>
                  <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                    Program / Course
                  </TableHead>
                  <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                    Day &amp; Time
                  </TableHead>
                  <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                    Instructor
                  </TableHead>
                  <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                    Type &amp; Section
                  </TableHead>
                  <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                    Room
                  </TableHead>
                  <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-700">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-4 w-44" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-5 w-20 rounded-md" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4">
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell className="py-3.5 px-4 text-right">
                        <Skeleton className="h-7 w-16 ml-auto rounded-lg" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : pagination.pageItems.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-slate-400"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Calendar className="w-7 h-7 text-slate-300" />
                        <span className="font-semibold text-slate-600">
                          No class schedules created yet
                        </span>
                        <span className="text-xs text-slate-400">
                          Click &quot;Add Class Schedule&quot; to assign weekly
                          sessions to a program.
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  pagination.pageItems.map((item) => {
                    const dayObj = DAYS.find((d) => d.index === item.dayIndex);
                    return (
                      <TableRow key={item._id} className="hover:bg-slate-50/80">
                        <TableCell className="py-3.5 px-4">
                          <div className="font-bold text-[#0B1E2B]">
                            {item.courseTitle}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                            {item.courseCode}
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800">
                            {dayObj?.full || item.dayLabel || "Monday"}
                          </div>
                          <div className="text-[11px] text-slate-500 inline-flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>
                              {item.startTime} – {item.endTime}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5 px-4 font-medium text-slate-700">
                          {item.tutorName || "Academic Mentor"}
                        </TableCell>
                        <TableCell className="py-3.5 px-4">
                          <Badge
                            variant="outline"
                            className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-semibold"
                          >
                            {item.teachingType} · {item.section}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3.5 px-4 text-slate-600 font-medium">
                          {item.buildingRoom}
                        </TableCell>
                        <TableCell className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 cursor-pointer"
                              title="Edit Schedule"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingItem(item)}
                              className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                              title="Delete Schedule"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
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

      {/* CREATE / EDIT SCHEDULE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
              <div>
                <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                  {modalMode === "edit"
                    ? "Edit Class Schedule"
                    : "Add Class Schedule"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Students enrolled in the selected program will see this
                  session on their weekly timetable.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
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

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Connected Program <span className="text-rose-500">*</span>
                  </label>
                  <FormSelect
                    value={formState.programId || "none"}
                    onChange={handleProgramChange}
                    options={[
                      { value: "none", label: "None (Custom course)" },
                      ...(dbPrograms || []).map((p) => ({
                        value: p._id,
                        label: p.title,
                        description: p.subject || "Program",
                      })),
                    ]}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Course Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.courseTitle}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        courseTitle: e.target.value,
                      })
                    }
                    placeholder="e.g. Database Systems"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Course Code
                  </label>
                  <input
                    type="text"
                    value={formState.courseCode}
                    onChange={(e) =>
                      setFormState({ ...formState, courseCode: e.target.value })
                    }
                    placeholder="e.g. CS-201"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Instructor
                  </label>
                  <FormSelect
                    value={formState.tutorId || "none"}
                    onChange={handleTutorChange}
                    options={[
                      { value: "none", label: "None" },
                      ...(dbTutors || []).map((t) => ({
                        value: t._id,
                        label: t.name,
                        description: t.subject || t.title || "Instructor",
                      })),
                    ]}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Day of Week
                  </label>
                  <FormSelect
                    value={String(formState.dayIndex)}
                    onChange={(val) =>
                      setFormState({ ...formState, dayIndex: Number(val) })
                    }
                    options={DAYS.map((d) => ({
                      value: String(d.index),
                      label: d.full,
                    }))}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={formState.startTime}
                    onChange={(e) =>
                      setFormState({ ...formState, startTime: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={formState.endTime}
                    onChange={(e) =>
                      setFormState({ ...formState, endTime: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Teaching Type
                  </label>
                  <FormSelect
                    value={formState.teachingType}
                    onChange={(val) =>
                      setFormState({
                        ...formState,
                        teachingType: val as "LECT" | "LAB" | "TUTORIAL",
                      })
                    }
                    options={[
                      { value: "LECT", label: "LECT (Lecture)" },
                      { value: "LAB", label: "LAB (Hands-on Lab)" },
                      {
                        value: "TUTORIAL",
                        label: "TUTORIAL (1:1 / Small Group)",
                      },
                    ]}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Section
                  </label>
                  <input
                    type="text"
                    value={formState.section}
                    onChange={(e) =>
                      setFormState({ ...formState, section: e.target.value })
                    }
                    placeholder="e.g. SEC-1"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Room / Online Classroom
                  </label>
                  <input
                    type="text"
                    value={formState.buildingRoom}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        buildingRoom: e.target.value,
                      })
                    }
                    placeholder="e.g. Online Room A or C1-314"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {modalMode === "edit" ? "Save Schedule" : "Create Schedule"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Delete Class Schedule
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Remove{" "}
              <strong className="text-slate-800">
                {deletingItem.courseTitle}
              </strong>{" "}
              ({deletingItem.startTime}–{deletingItem.endTime}) from the
              timetable?
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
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
