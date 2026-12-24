"use client";

import React from "react";
import { Plus } from "lucide-react";

interface SubjectsHeaderProps {
  onCreate: () => void;
}

export function SubjectsHeader({ onCreate }: SubjectsHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Subjects
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Create academic disciplines and connect them directly with Programs
          and Instructors.
        </p>
      </div>

      <button
        type="button"
        onClick={onCreate}
        className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
      >
        <Plus className="w-4 h-4" />
        <span>Add Subject</span>
      </button>
    </div>
  );
}
