"use client";

import React from "react";
import { Loader2, X } from "lucide-react";
import {
  COURSE_SYLLABUS_EDITOR_COPY,
  MODULE_STATUS_OPTIONS,
  type ModuleStatus,
} from "@/constants/instructor/courses";

interface CourseModuleFormModalProps {
  isEditing: boolean;
  modTitle: string;
  onTitleChange: (value: string) => void;
  modHours: string;
  onHoursChange: (value: string) => void;
  modStatus: ModuleStatus;
  onStatusChange: (status: ModuleStatus) => void;
  modDesc: string;
  onDescChange: (value: string) => void;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function CourseModuleFormModal({
  isEditing,
  modTitle,
  onTitleChange,
  modHours,
  onHoursChange,
  modStatus,
  onStatusChange,
  modDesc,
  onDescChange,
  isSaving,
  onSubmit,
  onClose,
}: CourseModuleFormModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="text-lg font-black text-[#0B1E2B] font-display">
            {isEditing
              ? COURSE_SYLLABUS_EDITOR_COPY.editModuleLabel
              : COURSE_SYLLABUS_EDITOR_COPY.addModuleLabel}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Module Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={modTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Enter module title"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Estimated Hours
              </label>
              <input
                type="number"
                min={1}
                max={40}
                value={modHours}
                onChange={(e) => onHoursChange(e.target.value)}
                placeholder="Enter hours"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Module Status
              </label>
              <select
                value={modStatus}
                onChange={(e) => onStatusChange(e.target.value as ModuleStatus)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
              >
                {MODULE_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Description &amp; Learning Topics
            </label>
            <textarea
              rows={3}
              value={modDesc}
              onChange={(e) => onDescChange(e.target.value)}
              placeholder="Enter module description"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
