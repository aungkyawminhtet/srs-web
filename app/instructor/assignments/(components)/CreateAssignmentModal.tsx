"use client";

import React from "react";
import { Loader2, Paperclip, Upload, X } from "lucide-react";
import type { ProgramItem } from "@/lib/api/types";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  ASSIGNMENT_TOPIC_OPTIONS,
  INSTRUCTOR_ASSIGNMENT_UPLOAD,
  type AssignmentFormState,
} from "@/constants/instructor/assignments";

interface CreateAssignmentModalProps {
  programs: ProgramItem[];
  form: AssignmentFormState;
  onFormChange: (next: AssignmentFormState) => void;
  uploadError: string | null;
  isUploading: boolean;
  isSaving: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function CreateAssignmentModal({
  programs,
  form,
  onFormChange,
  uploadError,
  isUploading,
  isSaving,
  onFileUpload,
  onSubmit,
  onClose,
}: CreateAssignmentModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl my-8">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div>
            <h2 className="text-lg font-black text-[#0B1E2B] font-display">
              Create Assignment
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Students enrolled in the selected course will receive this
              assignment immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                Assign to Course <span className="text-rose-500">*</span>
              </label>
              <FormSelect
                value={form.courseId}
                onChange={(val) => onFormChange({ ...form, courseId: val })}
                options={programs.map((p) => ({
                  value: p._id,
                  label: p.title,
                  description: p.subject || "Program",
                }))}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                Assignment Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  onFormChange({ ...form, title: e.target.value })
                }
                placeholder="e.g. Week 3 Lab: SQL JOINs & Normalization"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Topic
              </label>
              <FormSelect
                value={form.topic}
                onChange={(val) => onFormChange({ ...form, topic: val })}
                options={ASSIGNMENT_TOPIC_OPTIONS.map((t) => ({
                  value: t,
                  label: t,
                }))}
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Max Points
              </label>
              <input
                type="number"
                min={0}
                max={1000}
                value={form.maxPoints}
                onChange={(e) =>
                  onFormChange({
                    ...form,
                    maxPoints: Number(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Due Date
              </label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) =>
                  onFormChange({ ...form, dueDate: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Reference Link (Optional)
              </label>
              <input
                type="url"
                value={form.referenceUrl}
                onChange={(e) =>
                  onFormChange({ ...form, referenceUrl: e.target.value })
                }
                placeholder="https://docs.google.com/..."
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Instructions &amp; Rubric
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                onFormChange({ ...form, description: e.target.value })
              }
              placeholder="Enter instructions"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">
              Attach File (Video, PDF, Image)
            </label>
            {uploadError && (
              <p className="text-[11px] font-semibold text-rose-600 mb-1.5">
                {uploadError}
              </p>
            )}
            {form.attachmentUrl ? (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800">
                <a
                  href={form.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold truncate hover:underline"
                >
                  <Paperclip className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {form.attachmentName || "Attached file"}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onFormChange({
                      ...form,
                      attachmentUrl: "",
                      attachmentName: "",
                    })
                  }
                  className="text-rose-600 hover:underline font-bold shrink-0 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 hover:border-sky-400 rounded-2xl p-4 text-center cursor-pointer relative bg-slate-50/50 transition-colors">
                <input
                  type="file"
                  accept={INSTRUCTOR_ASSIGNMENT_UPLOAD.accept}
                  onChange={onFileUpload}
                  disabled={isUploading}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="flex flex-col items-center gap-1 text-slate-500">
                  {isUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                  ) : (
                    <Upload className="w-4 h-4 text-sky-600" />
                  )}
                  <span className="font-semibold text-slate-700">
                    {isUploading
                      ? INSTRUCTOR_ASSIGNMENT_UPLOAD.uploadingPrompt
                      : INSTRUCTOR_ASSIGNMENT_UPLOAD.uploadPrompt}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {INSTRUCTOR_ASSIGNMENT_UPLOAD.uploadHint}
                  </span>
                </div>
              </div>
            )}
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
              className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Assign to Class</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
