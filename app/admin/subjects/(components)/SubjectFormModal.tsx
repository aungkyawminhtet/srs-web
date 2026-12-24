"use client";

import React from "react";
import { BookMarked, CheckCircle2 } from "lucide-react";
import { FormSelect, MultiFormSelect } from "@/components/shared/CustomSelect";
import type { ProgramItem, SubjectItem } from "@/lib/api/types";
import {
  SUBJECT_CATEGORY_OPTIONS,
  SUBJECT_GRADE_LEVEL_OPTIONS,
  SUBJECT_ICON_OPTIONS,
  SUBJECT_STATUS_OPTIONS,
  type SubjectFormState,
} from "@/constants/admin/subjects";

interface SubjectFormModalProps {
  open: boolean;
  editingSubject: SubjectItem | null;
  formState: SubjectFormState;
  setFormState: React.Dispatch<React.SetStateAction<SubjectFormState>>;
  programs: ProgramItem[];
  formError: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SubjectFormModal({
  open,
  editingSubject,
  formState,
  setFormState,
  programs,
  formError,
  isSaving,
  onClose,
  onSubmit,
}: SubjectFormModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200/80 max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 font-display">
                {editingSubject
                  ? "Edit Subject & Connections"
                  : "Create New Subject"}
              </h3>
              <p className="text-xs text-slate-500">
                Define subject details and link Programs that belong to this
                discipline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-lg leading-none p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Subject Name *
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) =>
                  setFormState({ ...formState, name: e.target.value })
                }
                placeholder="Enter subject name"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Code *</label>
              <input
                type="text"
                required
                value={formState.code}
                onChange={(e) =>
                  setFormState({ ...formState, code: e.target.value })
                }
                placeholder="Enter code"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono uppercase focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Curriculum Category
              </label>
              <FormSelect
                value={formState.category}
                onChange={(category) =>
                  setFormState({ ...formState, category })
                }
                options={SUBJECT_CATEGORY_OPTIONS}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Grade Level
              </label>
              <FormSelect
                value={formState.gradeLevel}
                onChange={(gradeLevel) =>
                  setFormState({ ...formState, gradeLevel })
                }
                options={SUBJECT_GRADE_LEVEL_OPTIONS}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Description &amp; Overview
            </label>
            <textarea
              rows={3}
              value={formState.description}
              onChange={(e) =>
                setFormState({ ...formState, description: e.target.value })
              }
              placeholder="Enter description"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Connect Programs
            </label>
            <MultiFormSelect
              values={formState.programIds}
              onChange={(programIds) =>
                setFormState({ ...formState, programIds })
              }
              noneLabel="None"
              options={programs.map((prog) => ({
                value: prog._id,
                label: prog.title,
                description: prog.gradeLevel || prog.level || "All Levels",
              }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Display Icon
              </label>
              <FormSelect
                value={formState.icon}
                onChange={(icon) => setFormState({ ...formState, icon })}
                options={SUBJECT_ICON_OPTIONS}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Theme Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formState.color}
                  onChange={(e) =>
                    setFormState({ ...formState, color: e.target.value })
                  }
                  className="w-10 h-10 rounded-lg border border-slate-200 p-1 cursor-pointer bg-slate-50"
                />
                <input
                  type="text"
                  value={formState.color}
                  onChange={(e) =>
                    setFormState({ ...formState, color: e.target.value })
                  }
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Status</label>
            <div className="flex items-center gap-4 pt-1">
              {SUBJECT_STATUS_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="status"
                    checked={formState.status === opt.value}
                    onChange={() =>
                      setFormState({ ...formState, status: opt.value })
                    }
                    className="text-[#0A5C4C] focus:ring-[#0A5C4C]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isSaving
                  ? "Saving..."
                  : editingSubject
                    ? "Update Subject"
                    : "Create Subject"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
