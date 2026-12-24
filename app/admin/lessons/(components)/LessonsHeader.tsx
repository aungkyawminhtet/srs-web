"use client";

import React from "react";
import { Plus } from "lucide-react";

interface LessonsHeaderProps {
  onCreate: () => void;
}

export function LessonsHeader({ onCreate }: LessonsHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        Lessons
      </h1>

      <button
        type="button"
        onClick={onCreate}
        className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>Add Lesson</span>
      </button>
    </div>
  );
}
