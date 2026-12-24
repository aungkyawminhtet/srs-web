"use client";

import React from "react";
import { ExternalLink, FileCheck2 } from "lucide-react";
import type { AssignmentItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";

export interface StudentAssignmentEntry {
  assignment: AssignmentItem;
  submission?: NonNullable<AssignmentItem["submissions"]>[number];
}

interface StudentAssignmentsSectionProps {
  studentAssignments: StudentAssignmentEntry[];
}

export function StudentAssignmentsSection({
  studentAssignments,
}: StudentAssignmentsSectionProps) {
  if (studentAssignments.length === 0) {
    return (
      <div className="py-12 text-center text-slate-400 text-xs">
        <FileCheck2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        No assignments found for this student&apos;s enrolled courses yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {studentAssignments.map(({ assignment, submission }) => (
        <div
          key={assignment._id}
          className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                {assignment.title}
              </span>
              <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                {assignment.courseTitle || assignment.course}
              </span>
            </div>
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
              <span>Due: {assignment.dueDate || "—"}</span>
              <span>Advisor: {assignment.advisorName}</span>
              {submission?.score && (
                <span className="font-bold text-emerald-700">
                  Score: {submission.score}
                </span>
              )}
            </div>
            {submission?.feedback && (
              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-1">
                Feedback: {submission.feedback}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {submission?.reportFileUrl && (
              <a
                href={submission.reportFileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                <span>Submission</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <Badge
              variant="outline"
              className={
                submission?.status === "reviewed"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]"
                  : submission
                    ? "bg-sky-50 text-sky-700 border-sky-200 text-[10px]"
                    : "bg-amber-50 text-amber-800 border-amber-200 text-[10px]"
              }
            >
              {submission?.status === "reviewed"
                ? "Graded"
                : submission
                  ? "Submitted"
                  : "Assigned"}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
}
