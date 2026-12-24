"use client";

import React from "react";
import Link from "next/link";
import {
  ExternalLink,
  Link as LinkIcon,
  MessageSquare,
  X,
} from "lucide-react";
import type { AssignmentItem, EnrollmentItem } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { getEnrolledStudentsForCourse } from "./InstructorAssignmentsListCard";

export interface GradeDraft {
  score: string;
  feedback: string;
}

interface ReviewSubmissionsModalProps {
  assignment: AssignmentItem;
  enrollments: EnrollmentItem[];
  gradeDrafts: Record<string, GradeDraft>;
  onDraftChange: (submissionId: string, draft: GradeDraft) => void;
  isGrading: boolean;
  onReturnGrade: (assignmentId: string, submissionId: string) => void;
  onClose: () => void;
}

export function ReviewSubmissionsModal({
  assignment,
  enrollments,
  gradeDrafts,
  onDraftChange,
  isGrading,
  onReturnGrade,
  onClose,
}: ReviewSubmissionsModalProps) {
  const submittedEmails = new Set(
    (assignment.submissions || [])
      .map((s) => (s.studentEmail || "").toLowerCase())
      .filter(Boolean)
  );
  const missingStudents = getEnrolledStudentsForCourse(
    assignment,
    enrollments
  ).filter((st) => !st.email || !submittedEmails.has(st.email));

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto my-6 space-y-5">
        <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge
                variant="outline"
                className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200 text-[11px]"
              >
                {assignment.topic || "Homework"}
              </Badge>
              <span className="text-xs text-slate-500 font-medium">
                {assignment.courseTitle || assignment.course} · Max{" "}
                {assignment.maxPoints ?? 100} pts
              </span>
            </div>
            <h2 className="text-xl font-black text-[#0B1E2B] font-display">
              {assignment.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Turned-In Work ({assignment.submissions?.length ?? 0})
          </h3>

          {!assignment.submissions || assignment.submissions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-400">
              No students have turned in work for this assignment yet.
            </div>
          ) : (
            assignment.submissions.map((sub, idx) => {
              const subId = sub._id || String(idx);
              const draft = gradeDrafts[subId] || {
                score: sub.score || "",
                feedback: sub.feedback || "",
              };
              const isReviewed = sub.status === "reviewed";

              return (
                <div
                  key={subId}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/50 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {sub.studentName}
                      </div>
                      {sub.studentEmail && (
                        <div className="text-[11px] text-slate-400">
                          {sub.studentEmail}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={
                          isReviewed
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }
                      >
                        {isReviewed
                          ? `Graded: ${sub.score || "Done"}`
                          : "Turned in"}
                      </Badge>
                      {sub.studentEmail && (
                        <Link
                          href={`/instructor/messages?student=${encodeURIComponent(
                            sub.studentEmail
                          )}`}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-[#0A5C4C] hover:bg-emerald-50"
                          title="Message student"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {sub.notes && (
                    <p className="text-slate-700 bg-white p-2.5 rounded-xl border border-slate-100">
                      {sub.notes}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    {sub.reportLink && (
                      <a
                        href={sub.reportLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#0A5C4C] font-bold hover:underline"
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                        <span>Open Solution Link</span>
                      </a>
                    )}
                    {sub.reportFileUrl && (
                      <a
                        href={sub.reportFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#0A5C4C] font-bold hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View Attached File</span>
                      </a>
                    )}
                  </div>

                  {sub._id && (
                    <div className="pt-2.5 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      <div className="sm:col-span-3">
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">
                          Score / {assignment.maxPoints ?? 100}
                        </label>
                        <input
                          type="text"
                          value={draft.score}
                          onChange={(e) =>
                            onDraftChange(subId, {
                              ...draft,
                              score: e.target.value,
                            })
                          }
                          placeholder={`e.g. 92/${assignment.maxPoints ?? 100}`}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">
                          Private Feedback
                        </label>
                        <input
                          type="text"
                          value={draft.feedback}
                          onChange={(e) =>
                            onDraftChange(subId, {
                              ...draft,
                              feedback: e.target.value,
                            })
                          }
                          placeholder="Great structure, check edge cases..."
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="button"
                          disabled={isGrading}
                          onClick={() => onReturnGrade(assignment._id, sub._id!)}
                          className="w-full px-3 py-1.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                        >
                          {isReviewed ? "Update Grade" : "Return Grade"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {missingStudents.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Not Turned In Yet ({missingStudents.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {missingStudents.map((st, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 truncate">
                      {st.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {st.email}
                    </div>
                  </div>
                  {st.email && (
                    <Link
                      href={`/instructor/messages?student=${encodeURIComponent(
                        st.email
                      )}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#0A5C4C] font-bold text-[11px] hover:bg-emerald-50 shrink-0"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Chat</span>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
