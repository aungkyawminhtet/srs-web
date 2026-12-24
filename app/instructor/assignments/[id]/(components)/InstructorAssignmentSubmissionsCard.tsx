"use client";

import React from "react";
import Link from "next/link";
import type { AssignmentItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { INSTRUCTOR_ASSIGNMENT_DETAIL_COPY } from "@/constants/instructor/assignments";

interface InstructorAssignmentSubmissionsCardProps {
  assignment: AssignmentItem;
}

export function InstructorAssignmentSubmissionsCard({
  assignment,
}: InstructorAssignmentSubmissionsCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className="bg-emerald-50 text-emerald-800 border-emerald-200"
        >
          {assignment.courseTitle || assignment.course}
        </Badge>
        <span className="text-slate-500">Due: {assignment.dueDate}</span>
      </div>

      {(assignment.description || assignment.meta) && (
        <p className="text-sm text-slate-700 leading-relaxed">
          {assignment.description || assignment.meta}
        </p>
      )}

      <div className="pt-4 border-t border-slate-100 space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.submissionsHeading} (
          {assignment.submissions?.length ?? 0})
        </h2>
        {assignment.submissions && assignment.submissions.length > 0 ? (
          assignment.submissions.map((sub, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {sub.studentName}
                  </span>
                  {sub.score && (
                    <Badge
                      variant="outline"
                      className="bg-white text-emerald-700"
                    >
                      {sub.score}
                    </Badge>
                  )}
                </div>
                {sub.notes && (
                  <p className="text-slate-600 truncate">{sub.notes}</p>
                )}
              </div>
              <Link
                href={`/instructor/assignments/${assignment._id}/submissions/${i}`}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[#0A5C4C] font-bold hover:bg-emerald-50 shrink-0"
              >
                {INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.reviewLabel}
              </Link>
            </div>
          ))
        ) : (
          <p className="text-slate-400">
            {INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.emptySubmissionsText}
          </p>
        )}
      </div>
    </div>
  );
}
