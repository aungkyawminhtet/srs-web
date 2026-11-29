"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAssignmentDetailQuery, useUpdateAssignmentMutation } from "@/hooks/api";

export default function SubmissionGradingPage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = (params?.id as string) || "";
  const submissionId = (params?.submissionId as string) || "";

  const { data: assignment, isLoading } = useAssignmentDetailQuery(assignmentId);
  const updateAssignment = useUpdateAssignmentMutation();

  const [grade, setGrade] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [savedToast, setSavedToast] = useState(false);

  const submissionIndex = Number(submissionId);
  const submission =
    assignment?.submissions?.[Number.isNaN(submissionIndex) ? 0 : submissionIndex] || null;

  useEffect(() => {
    if (!assignment) return;
    if (assignment.grade !== undefined && assignment.grade !== null) {
      setGrade(String(assignment.grade));
    }
    if (assignment.feedback) {
      setFeedback(assignment.feedback);
    }
  }, [assignment]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Assignment Not Found</h2>
        <Link
          href="/instructor/assignments"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Assignments</span>
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateAssignment.mutateAsync({
      id: assignment._id,
      payload: {
        status: "graded",
        grade: grade.trim() || undefined,
        feedback: feedback.trim(),
      },
    });
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      router.push(`/instructor/assignments/${assignmentId}`);
    }, 900);
  };

  const attachmentUrl = submission?.reportFileUrl || submission?.reportLink;

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex items-center gap-3">
        <Link
          href={`/instructor/assignments/${assignmentId}`}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Submission Review
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-slate-900">
              {submission?.studentName || "Student Submission"}
            </span>
            <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200">
              {assignment.courseTitle || assignment.course}
            </Badge>
          </div>
          <p className="text-slate-600 leading-relaxed">
            {submission?.notes || assignment.submissionNotes || "Submitted work attached."}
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

        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs"
        >
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Score (Max {assignment.maxPoints ?? 100})
            </label>
            <input
              type="number"
              min={0}
              max={assignment.maxPoints ?? 100}
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="e.g. 95"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#0A5C4C]"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">Instructor Feedback</label>
            <textarea
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Write constructive feedback..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#0A5C4C]"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {savedToast ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                Saved to database
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={updateAssignment.isPending}
              className="px-4 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {updateAssignment.isPending ? "Saving..." : "Save Grade"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
