"use client";

import React from "react";
import { AlertTriangle, Loader2, Upload, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { PlatformPostItem } from "@/lib/api/types";
import type {
  PlatformActivityTab,
  PlatformPostFormState,
} from "@/constants/admin/platform-activities";

interface PlatformPostFormModalProps {
  isOpen: boolean;
  isEditing: boolean;
  activeTab: PlatformActivityTab;
  form: PlatformPostFormState;
  onChange: (next: PlatformPostFormState) => void;
  categoryOptions: Array<{ value: string; label: string }>;
  onUploadImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function PlatformPostFormModal({
  isOpen,
  isEditing,
  activeTab,
  form,
  onChange,
  categoryOptions,
  onUploadImage,
  isSaving,
  onClose,
  onSubmit,
}: PlatformPostFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl relative my-8">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-black text-[#0B1E2B] font-display">
            {isEditing ? "Edit" : "Add"}{" "}
            {activeTab === "achievement" ? "Achievement" : "Activity"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => onChange({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Category
              </label>
              <FormSelect
                value={form.category}
                onChange={(val) => onChange({ ...form, category: val })}
                options={categoryOptions}
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Date
              </label>
              <input
                type="date"
                value={form.eventDate}
                onChange={(e) =>
                  onChange({ ...form, eventDate: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {activeTab === "achievement" && (
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Award / Metric Badge
              </label>
              <input
                type="text"
                value={form.metricBadge}
                onChange={(e) =>
                  onChange({ ...form, metricBadge: e.target.value })
                }
                placeholder="Enter badge"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          )}

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Short Summary
            </label>
            <input
              type="text"
              value={form.summary}
              onChange={(e) => onChange({ ...form, summary: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Full Details
            </label>
            <textarea
              rows={3}
              value={form.content}
              onChange={(e) => onChange({ ...form, content: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Cover Image (optional)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Image URL or upload"
                value={form.imageUrl}
                onChange={(e) =>
                  onChange({ ...form, imageUrl: e.target.value })
                }
                className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
              <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={onUploadImage}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="font-bold text-slate-700">
              Publish on client page
            </span>
            <Switch
              checked={form.isPublished}
              onCheckedChange={(checked) =>
                onChange({ ...form, isPublished: checked })
              }
              className="data-checked:bg-[#0A5C4C]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              className="px-4 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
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

interface PlatformPostDeleteModalProps {
  item: PlatformPostItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function PlatformPostDeleteModal({
  item,
  isDeleting,
  onCancel,
  onConfirm,
}: PlatformPostDeleteModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">Delete Item</h3>
        <p className="text-xs text-slate-500 mt-1">
          Remove <strong className="text-slate-800">{item.title}</strong>?
        </p>
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
