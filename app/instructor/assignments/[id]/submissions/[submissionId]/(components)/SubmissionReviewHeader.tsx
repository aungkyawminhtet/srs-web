"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { INSTRUCTOR_ASSIGNMENT_DETAIL_COPY } from "@/constants/instructor/assignments";

interface SubmissionReviewHeaderProps {
  assignmentId: string;
}

export function SubmissionReviewHeader({
  assignmentId,
}: SubmissionReviewHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href={`/instructor/assignments/${assignmentId}`}
        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
      </Link>
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.submissionReviewTitle}
      </h1>
    </div>
  );
}
