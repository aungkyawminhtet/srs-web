"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Edit2, Loader2, Trash2 } from "lucide-react";

interface ScheduleDetailHeaderProps {
  isEditing: boolean;
  onToggleEdit: () => void;
  isDeleting: boolean;
  onDelete: () => void;
}

export function ScheduleDetailHeader({
  isEditing,
  onToggleEdit,
  isDeleting,
  onDelete,
}: ScheduleDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/scheduling"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Scheduling</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleEdit}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs cursor-pointer"
        >
          <Edit2 className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>{isEditing ? "Cancel Edit" : "Edit Schedule"}</span>
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={onDelete}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          {isDeleting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Trash2 className="w-3.5 h-3.5" />
          )}
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
}
