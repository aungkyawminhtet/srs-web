"use client";

import React from "react";
import { Loader2, Upload, X } from "lucide-react";
import type { LibraryItem } from "@/lib/api/types";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  CONTENT_FILE_TYPE_OPTIONS,
  type LearningContentFormState,
} from "@/constants/admin/content";

interface ContentFormModalProps {
  isOpen: boolean;
  isEditing: boolean;
  form: LearningContentFormState;
  onChange: (next: LearningContentFormState) => void;
  onUploadFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ContentFormModal({
  isOpen,
  isEditing,
  form,
  onChange,
  onUploadFile,
  isUploading,
  isSaving,
  onClose,
  onSubmit,
}: ContentFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-black text-[#0B1E2B] font-display">
            {isEditing ? "Edit Resource" : "Add Resource"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Resource Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => onChange({ ...form, title: e.target.value })}
              placeholder="e.g. Algebra Foundations Study Sheet"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Program / Course *
              </label>
              <input
                type="text"
                required
                value={form.courseTitle}
                onChange={(e) =>
                  onChange({ ...form, courseTitle: e.target.value })
                }
                placeholder="e.g. Algebra I"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                File Type
              </label>
              <FormSelect
                value={form.fileType}
                onChange={(val) =>
                  onChange({
                    ...form,
                    fileType: val as LibraryItem["fileType"],
                  })
                }
                options={CONTENT_FILE_TYPE_OPTIONS}
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Resource URL *
            </label>
            <input
              type="text"
              required
              value={form.fileUrl}
              onChange={(e) => onChange({ ...form, fileUrl: e.target.value })}
              placeholder="https://... or upload a file below"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                File Size
              </label>
              <input
                type="text"
                value={form.fileSize}
                onChange={(e) =>
                  onChange({ ...form, fileSize: e.target.value })
                }
                placeholder="e.g. 2.4 MB"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <label className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
              {isUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#0A5C4C]" />
              )}
              <span>{isUploading ? "Uploading..." : "Upload File"}</span>
              <input
                type="file"
                onChange={onUploadFile}
                className="hidden"
                disabled={isUploading}
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="px-4 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isEditing ? "Update" : "Save"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ContentDeleteModalProps {
  item: LibraryItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ContentDeleteModal({
  item,
  isDeleting,
  onCancel,
  onConfirm,
}: ContentDeleteModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4">
        <h3 className="text-lg font-black text-[#0B1E2B] font-display">
          Delete Resource?
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Remove <span className="font-bold text-slate-900">{item.title}</span>{" "}
          from the learning content library? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-1 text-xs">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}
