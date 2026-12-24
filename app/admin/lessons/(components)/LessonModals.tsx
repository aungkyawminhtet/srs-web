"use client";

import React from "react";
import {
  AlertTriangle,
  Calendar,
  Clock,
  Loader2,
  MapPin,
  User,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { ProgramItem, ScheduleItem, TutorItem } from "@/lib/api/types";
import {
  DAYS_OPTIONS,
  LESSON_TEACHING_TYPE_OPTIONS,
  type CreateLessonFormState,
} from "@/constants/admin/lessons";

interface CreateLessonModalProps {
  open: boolean;
  createForm: CreateLessonFormState;
  setCreateForm: React.Dispatch<React.SetStateAction<CreateLessonFormState>>;
  programs: ProgramItem[];
  tutors: TutorItem[];
  formError: string | null;
  isSaving: boolean;
  resolveProgramCode: (prog: ProgramItem) => string;
  onSelectProgram: (programId: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function CreateLessonModal({
  open,
  createForm,
  setCreateForm,
  programs,
  tutors,
  formError,
  isSaving,
  resolveProgramCode,
  onSelectProgram,
  onClose,
  onSubmit,
}: CreateLessonModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
          <h2 className="text-xl font-black text-[#0B1E2B] font-display">
            Add Lesson
          </h2>
          <button
            type="button"
            onClick={onClose}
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

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Available Courses / Programs
            </label>
            <FormSelect
              value={createForm.programId}
              onChange={onSelectProgram}
              options={[
                {
                  value: "",
                  label: "Select a course (auto-fills code & title)",
                },
                ...programs.map((prog) => ({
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
              <label className="font-bold text-slate-700 block mb-1">Day</label>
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
                {tutors.map((t) => (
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
                options={LESSON_TEACHING_TYPE_OPTIONS}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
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
  );
}

interface ViewLessonModalProps {
  lesson: ScheduleItem | null;
  getDayName: (dayIndex?: number, fallback?: string) => string;
  onClose: () => void;
}

export function ViewLessonModal({
  lesson,
  getDayName,
  onClose,
}: ViewLessonModalProps) {
  if (!lesson) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-bold"
          >
            {lesson.courseCode}
          </Badge>
          <Badge variant="outline" className="text-[11px] font-semibold">
            {lesson.teachingType} · Sec {lesson.section}
          </Badge>
        </div>

        <h3 className="text-xl font-black text-[#0B1E2B] font-display">
          {lesson.courseTitle}
        </h3>

        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-[#0A5C4C]" />
            <span>{getDayName(lesson.dayIndex, lesson.dayLabel)}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#0A5C4C]" />
            <span>
              {lesson.startTime} – {lesson.endTime}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[#0A5C4C]" />
            <span>Tutor: {lesson.tutorName || "—"}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#0A5C4C]" />
            <span>Room: {lesson.buildingRoom}</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface EditLessonModalProps {
  editingLesson: ScheduleItem | null;
  setEditingLesson: React.Dispatch<React.SetStateAction<ScheduleItem | null>>;
  formError: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditLessonModal({
  editingLesson,
  setEditingLesson,
  formError,
  isSaving,
  onClose,
  onSubmit,
}: EditLessonModalProps) {
  if (!editingLesson) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
          <h2 className="text-xl font-black text-[#0B1E2B] font-display">
            Edit Lesson
          </h2>
          <button
            type="button"
            onClick={onClose}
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

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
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
              <label className="font-bold text-slate-700 block mb-1">Day</label>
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
                value={editingLesson.teachingType === "LAB" ? "LAB" : "LECT"}
                onChange={(val) =>
                  setEditingLesson({
                    ...editingLesson,
                    teachingType: val as "LECT" | "LAB",
                  })
                }
                options={LESSON_TEACHING_TYPE_OPTIONS}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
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
  );
}

interface DeleteLessonModalProps {
  lesson: ScheduleItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteLessonModal({
  lesson,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteLessonModalProps) {
  if (!lesson) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">Delete Lesson</h3>
        <p className="text-xs text-slate-500 mt-1">
          Are you sure you want to delete{" "}
          <strong className="text-slate-800">{lesson.courseTitle}</strong>?
        </p>

        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
