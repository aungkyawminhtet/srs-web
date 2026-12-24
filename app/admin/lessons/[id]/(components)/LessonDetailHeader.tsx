"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function LessonDetailHeader() {
  return (
    <Link
      href="/admin/lessons"
      className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>Back to Lessons</span>
    </Link>
  );
}
