"use client";

import React from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { ProgramItem, ScheduleItem, TutorItem } from "@/lib/api/types";
import {
  SCHEDULE_DAYS,
  SCHEDULE_TEACHING_TYPES,
  type ScheduleFormState,
} from "@/constants/admin/scheduling";

interface ScheduleFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  formState: ScheduleFormState;
  onFormChange: (next: ScheduleFormState) => void;
  programs: ProgramItem[];
  tutors: TutorItem[];
  onProgramChange: (progId: string) => void;
  onTutorChange: (tutorId: string) => void;
  formError: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ScheduleFormModal({
  isOpen,
  mode,
  formState,
  onFormChange,
  programs,
  tutors,
  onProgramChange,
  onTutorChange,
  formError,
  isSaving,
  onClose,
  onSubmit,
}: ScheduleFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
          <div>
            <h2 className="text-xl font-black text-[#0B1E2B] font-display">
              {mode === "edit" ? "Edit Class Schedule" : "Add Class Schedule"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Students enrolled in the selected program will see this session on
              their weekly timetable.
            </p>
          </div>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                Connected Program <span className="text-rose-500">*</span>
              </label>
              <FormSelect
                value={formState.programId || "none"}
                onChange={onProgramChange}
                options={[
                  { value: "none", label: "None (Custom course)" },
                  ...programs.map((p) => ({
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
                  onFormChange({
                    ...formState,
                    courseTitle: e.target.value,
                  })
                }
                placeholder="Enter course title"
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
                  onFormChange({ ...formState, courseCode: e.target.value })
                }
                placeholder="Enter course code"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Instructor
              </label>
              <FormSelect
                value={formState.tutorId || "none"}
                onChange={onTutorChange}
                options={[
                  { value: "none", label: "None" },
                  ...tutors.map((t) => ({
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
                  onFormChange({ ...formState, dayIndex: Number(val) })
                }
                options={SCHEDULE_DAYS.map((d) => ({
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
                  onFormChange({ ...formState, startTime: e.target.value })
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
                  onFormChange({ ...formState, endTime: e.target.value })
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
                  onFormChange({
                    ...formState,
                    teachingType: val as "LECT" | "LAB" | "TUTORIAL",
                  })
                }
                options={SCHEDULE_TEACHING_TYPES}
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
                  onFormChange({ ...formState, section: e.target.value })
                }
                placeholder="Enter section"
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
                  onFormChange({
                    ...formState,
                    buildingRoom: e.target.value,
                  })
                }
                placeholder="Enter room"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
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
                {mode === "edit" ? "Save Schedule" : "Create Schedule"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ScheduleDeleteModalProps {
  item: ScheduleItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ScheduleDeleteModal({
  item,
  isDeleting,
  onCancel,
  onConfirm,
}: ScheduleDeleteModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">
          Delete Class Schedule
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Remove <strong className="text-slate-800">{item.courseTitle}</strong>{" "}
          ({item.startTime}–{item.endTime}) from the timetable?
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
