"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssignmentDetailQuery } from "@/hooks/api";
import { INSTRUCTOR_ASSIGNMENT_DETAIL_COPY } from "@/constants/instructor/assignments";
import { InstructorAssignmentDetailHeader } from "./(components)/InstructorAssignmentDetailHeader";
import { InstructorAssignmentSubmissionsCard } from "./(components)/InstructorAssignmentSubmissionsCard";

export default function AssignmentDetailPage() {
  const params = useParams();
  const assignmentId = (params?.id as string) || "";
  const { data: assignment, isLoading } =
    useAssignmentDetailQuery(assignmentId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-36 w-full rounded-2xl" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">
          {INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.notFoundTitle}
        </h2>
        <Link
          href={INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.backHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.backLabel}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <InstructorAssignmentDetailHeader title={assignment.title} />

      <InstructorAssignmentSubmissionsCard assignment={assignment} />
    </div>
  );
}
