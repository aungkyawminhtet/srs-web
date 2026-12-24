"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Award, Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AssignmentItem } from "@/lib/api/types";
import {
  ASSIGNMENT_DETAIL_LABELS,
  ASSIGNMENT_STATUS_BADGE_CLASSES,
  type StudentAssignmentStatus,
} from "@/constants/dashboard/assignments";

interface AssignmentDetailHeaderProps {
  assignment: AssignmentItem;
  myStatus: StudentAssignmentStatus;
  scoreLabel?: string;
}

export function AssignmentDetailHeader({
  assignment,
  myStatus,
  scoreLabel,
}: AssignmentDetailHeaderProps) {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={ASSIGNMENT_DETAIL_LABELS.backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0A5C4C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{ASSIGNMENT_DETAIL_LABELS.backLabel}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="bg-sky-50 text-sky-700 border-sky-200 font-bold"
          >
            {assignment.topic || "Homework"}
          </Badge>
          <Badge
            variant="outline"
            className={ASSIGNMENT_STATUS_BADGE_CLASSES[myStatus]}
          >
            {myStatus === "graded"
              ? `Graded: ${scoreLabel || "Done"}`
              : myStatus === "turned_in"
              ? "Turned in"
              : "Assigned"}
          </Badge>
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {assignment.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="font-bold text-slate-800">
            {assignment.courseTitle || assignment.course}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Due: {assignment.dueDate}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-slate-400" />
            <span>{assignment.maxPoints ?? 100} Points</span>
          </span>
          {assignment.advisorName && (
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>{assignment.advisorName}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
