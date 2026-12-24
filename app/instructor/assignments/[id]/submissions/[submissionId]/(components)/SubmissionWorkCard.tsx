"use client";

import React from "react";
import type { AssignmentItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";

type SubmissionEntry = NonNullable<AssignmentItem["submissions"]>[number];

interface SubmissionWorkCardProps {
  assignment: AssignmentItem;
  submission: SubmissionEntry | null;
}

export function SubmissionWorkCard({
  assignment,
  submission,
}: SubmissionWorkCardProps) {
  const attachmentUrl = submission?.reportFileUrl || submission?.reportLink;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-900">
          {submission?.studentName || "Student Submission"}
        </span>
        <Badge
          variant="outline"
          className="bg-emerald-50 text-emerald-800 border-emerald-200"
        >
          {assignment.courseTitle || assignment.course}
        </Badge>
      </div>
      <p className="text-slate-600 leading-relaxed">
        {submission?.notes ||
          assignment.submissionNotes ||
          "Submitted work attached."}
      </p>
      {attachmentUrl && (
        <a
          href={attachmentUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block text-[#0A5C4C] font-bold hover:underline"
        >
          Open Attachment →
        </a>
      )}
    </div>
  );
}
