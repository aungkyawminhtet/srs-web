"use client";

import React from "react";
import { Loader2, Paperclip, X } from "lucide-react";
import type { AssignmentItem } from "@/lib/api/types";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  ASSIGNMENT_TOPIC_OPTIONS,
  INSTRUCTOR_ASSIGNMENT_UPLOAD,
} from "@/constants/instructor/assignments";

interface EditAssignmentModalProps {
  item: AssignmentItem;
  onChange: (next: AssignmentItem) => void;
  isUploading: boolean;
  isSaving: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function EditAssignmentModal({
  item,
  onChange,
  isUploading,
  isSaving,
  onFileUpload,
  onSubmit,
  onClose,
}: EditAssignmentModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="text-lg font-black text-[#0B1E2B] font-display">
            Edit Assignment
          </h2>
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
            <label className="font-bold text-slate-700 block mb-1">Title</label>
            <input
              type="text"
              required
              value={item.title}
              onChange={(e) => onChange({ ...item, title: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Topic
              </label>
              <FormSelect
                value={item.topic || "Homework"}
                onChange={(val) => onChange({ ...item, topic: val })}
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
                value={item.maxPoints ?? 100}
                onChange={(e) =>
                  onChange({ ...item, maxPoints: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={item.dueDate}
                onChange={(e) => onChange({ ...item, dueDate: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Reference Link
              </label>
              <input
                type="url"
                value={item.referenceUrl || ""}
                onChange={(e) =>
                  onChange({ ...item, referenceUrl: e.target.value })
                }
                placeholder="https://..."
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Instructions
            </label>
            <textarea
              rows={3}
              value={item.description || ""}
              onChange={(e) =>
                onChange({ ...item, description: e.target.value })
              }
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">
              Attach File (Video, PDF, Image)
            </label>
            {item.attachmentUrl ? (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800">
                <a
                  href={item.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold truncate hover:underline"
                >
                  <Paperclip className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {item.attachmentName || "Attached file"}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...item,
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
              <div className="border-2 border-dashed border-slate-200 hover:border-sky-400 rounded-2xl p-3.5 text-center cursor-pointer relative bg-slate-50/50 transition-colors">
                <input
                  type="file"
                  accept={INSTRUCTOR_ASSIGNMENT_UPLOAD.accept}
                  onChange={onFileUpload}
                  disabled={isUploading}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <span className="text-slate-600 font-semibold">
                  {isUploading
                    ? INSTRUCTOR_ASSIGNMENT_UPLOAD.uploadingPrompt
                    : INSTRUCTOR_ASSIGNMENT_UPLOAD.uploadPrompt}
                </span>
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
              className="px-5 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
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
