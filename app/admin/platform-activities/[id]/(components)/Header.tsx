"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Edit2, Loader2 } from "lucide-react";

interface PlatformPostDetailHeaderProps {
  isPublished: boolean;
  isEditing: boolean;
  isSaving: boolean;
  onToggleEdit: () => void;
  onTogglePublish: () => void;
}

export function PlatformPostDetailHeader({
  isPublished,
  isEditing,
  isSaving,
  onToggleEdit,
  onTogglePublish,
}: PlatformPostDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/platform-activities"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Activities &amp; Contact</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleEdit}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs cursor-pointer"
        >
          <Edit2 className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>{isEditing ? "Cancel Edit" : "Edit Post"}</span>
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={onTogglePublish}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 ${
            isPublished
              ? "bg-amber-500 hover:bg-amber-600 text-white"
              : "bg-[#0A5C4C] hover:bg-[#08483B] text-white"
          }`}
        >
          {isSaving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          <span>{isPublished ? "Unpublish to Draft" : "Publish Live"}</span>
        </button>
      </div>
    </div>
  );
}
