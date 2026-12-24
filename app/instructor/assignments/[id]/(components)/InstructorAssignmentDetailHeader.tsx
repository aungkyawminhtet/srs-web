"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { INSTRUCTOR_ASSIGNMENT_DETAIL_COPY } from "@/constants/instructor/assignments";

interface InstructorAssignmentDetailHeaderProps {
  title: string;
}

export function InstructorAssignmentDetailHeader({
  title,
}: InstructorAssignmentDetailHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href={INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.backHref}
        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
      </Link>
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {title}
      </h1>
    </div>
  );
}
