"use client";

import React from "react";
import { Download, ExternalLink } from "lucide-react";
import type { AssignmentItem } from "@/lib/api/types";
import { ASSIGNMENT_DETAIL_LABELS } from "@/constants/dashboard/assignments";
import {
  isImageAssetUrl,
  isVideoAssetUrl,
} from "../../(components)/AssignmentQuickSubmitModal";
import type { AssignmentSubmissionEntry } from "../../(components)/AssignmentsListCard";

interface AssignmentInstructionsCardProps {
  assignment: AssignmentItem;
  submission?: AssignmentSubmissionEntry;
}

export function AssignmentInstructionsCard({
  assignment,
  submission,
}: AssignmentInstructionsCardProps) {
  return (
    <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-5">
      <h2 className="text-base font-bold text-[#0B1E2B] font-display">
        {ASSIGNMENT_DETAIL_LABELS.instructionsTitle}
      </h2>

      {assignment.description || assignment.meta ? (
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {assignment.description || assignment.meta}
        </p>
      ) : (
        <p className="text-xs text-slate-400">
          {ASSIGNMENT_DETAIL_LABELS.noInstructionsText}
        </p>
      )}

      {(assignment.referenceUrl || assignment.attachmentUrl) && (
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            {assignment.referenceUrl && (
              <a
                href={assignment.referenceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sky-200 text-sky-700 hover:bg-sky-50 text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Reference Link</span>
              </a>
            )}
            {assignment.attachmentUrl && (
              <a
                href={assignment.attachmentUrl}
                download={assignment.attachmentName || true}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100 text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  Download {assignment.attachmentName || "Attached Material"}
                </span>
              </a>
            )}
          </div>

          {isVideoAssetUrl(assignment.attachmentUrl) && (
            <video
              src={assignment.attachmentUrl}
              controls
              className="w-full rounded-2xl border border-slate-200 max-h-72 bg-black"
            />
          )}
          {isImageAssetUrl(assignment.attachmentUrl) && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={assignment.attachmentUrl}
              alt={assignment.attachmentName || "Assignment attachment"}
              className="w-full rounded-2xl border border-slate-200 max-h-72 object-contain bg-slate-50"
            />
          )}
        </div>
      )}

      {submission &&
        (submission.status === "reviewed" || Boolean(submission.feedback)) && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
            <div className="font-black text-sm">
              Instructor Evaluation: {submission.score || "Reviewed"}
            </div>
            {submission.feedback && (
              <p className="leading-relaxed">{submission.feedback}</p>
            )}
          </div>
        )}
    </div>
  );
}
