"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAssignmentDetailQuery,
  useUpdateAssignmentMutation,
} from "@/hooks/api";
import { INSTRUCTOR_ASSIGNMENT_DETAIL_COPY } from "@/constants/instructor/assignments";
import { SubmissionReviewHeader } from "./(components)/SubmissionReviewHeader";
import { SubmissionWorkCard } from "./(components)/SubmissionWorkCard";
import { SubmissionGradeForm } from "./(components)/SubmissionGradeForm";

export default function SubmissionGradingPage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = (params?.id as string) || "";
  const submissionId = (params?.submissionId as string) || "";

  const { data: assignment, isLoading } =
    useAssignmentDetailQuery(assignmentId);
  const updateAssignment = useUpdateAssignmentMutation();

  const [grade, setGrade] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [savedToast, setSavedToast] = useState(false);

  const submissionIndex = Number(submissionId);
  const submission =
    assignment?.submissions?.[
      Number.isNaN(submissionIndex) ? 0 : submissionIndex
    ] || null;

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

  return (
    <div className="space-y-6 pb-12 font-sans">
      <SubmissionReviewHeader assignmentId={assignmentId} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SubmissionWorkCard assignment={assignment} submission={submission} />

        <SubmissionGradeForm
          maxPoints={assignment.maxPoints ?? 100}
          grade={grade}
          onGradeChange={setGrade}
          feedback={feedback}
          onFeedbackChange={setFeedback}
          savedToast={savedToast}
          isSaving={updateAssignment.isPending}
          onSubmit={handleSave}
        />
      </div>
    </div>
  );
}
