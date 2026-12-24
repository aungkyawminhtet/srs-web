"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import {
  useAssignmentDetailQuery,
  useMyAssignmentsQuery,
  useProfileQuery,
  useSubmitAssignmentMutation,
  useUploadMutation,
} from "@/hooks/api";
import {
  ASSIGNMENT_DETAIL_LABELS,
  SUBMISSION_UPLOAD_CONFIG,
} from "@/constants/dashboard/assignments";
import {
  resolveStudentAssignmentStatus,
  resolveStudentSubmission,
} from "../(components)/AssignmentsListCard";
import { AssignmentDetailHeader } from "./(components)/AssignmentDetailHeader";
import { AssignmentInstructionsCard } from "./(components)/AssignmentInstructionsCard";
import { AssignmentSubmissionCard } from "./(components)/AssignmentSubmissionCard";

export default function StudentAssignmentDetailPage() {
  const params = useParams();
  const assignmentId = (params?.id as string) || "";
  const { data: session } = useSession();

  const { data: directAssignment, isLoading } =
    useAssignmentDetailQuery(assignmentId);
  const { data: myAssignments } = useMyAssignmentsQuery();
  const submitMutation = useSubmitAssignmentMutation();
  const uploadMutation = useUploadMutation();

  const [hasToken, setHasToken] = useState(false);
  const [storedEmail, setStoredEmail] = useState("");
  const [storedId, setStoredId] = useState("");
  const [storedName, setStoredName] = useState("");

  const [reportLink, setReportLink] = useState("");
  const [reportNotes, setReportNotes] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const auth = getStoredAuth();
    setStoredEmail((auth?.email || "").toLowerCase().trim());
    setStoredId(auth?._id || "");
    setStoredName(auth?.name || "");
    setHasToken(Boolean(getAuthToken()));
  }, []);

  const { data: liveProfile } = useProfileQuery(hasToken);

  const studentEmail = (
    liveProfile?.email ||
    session?.user?.email ||
    storedEmail ||
    ""
  )
    .toLowerCase()
    .trim();
  const studentId = liveProfile?._id || session?.user?.id || storedId || "";
  const studentName =
    liveProfile?.name || session?.user?.name || storedName || "Student";

  const assignment =
    directAssignment ||
    (myAssignments ?? []).find((a) => a._id === assignmentId);

  const mySubmission = assignment
    ? resolveStudentSubmission(assignment, studentEmail, studentId)
    : undefined;

  useEffect(() => {
    if (!mySubmission || hydrated) return;
    setReportLink(mySubmission.reportLink || "");
    setReportNotes(mySubmission.notes || "");
    setFileUrl(mySubmission.reportFileUrl || "");
    setFileName(mySubmission.reportFileUrl ? "Previously attached file" : "");
    setHydrated(true);
  }, [mySubmission, hydrated]);

  if (isLoading && !assignment) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-7 h-72 rounded-3xl" />
          <Skeleton className="lg:col-span-5 h-72 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">
          {ASSIGNMENT_DETAIL_LABELS.notFoundTitle}
        </h2>
        <p className="text-xs text-slate-500">
          {ASSIGNMENT_DETAIL_LABELS.notFoundDescription}
        </p>
        <Link
          href={ASSIGNMENT_DETAIL_LABELS.backHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{ASSIGNMENT_DETAIL_LABELS.backLabel}</span>
        </Link>
      </div>
    );
  }

  const myStatus = resolveStudentAssignmentStatus(
    assignment,
    studentEmail,
    studentId
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const uploaded = await uploadMutation.mutateAsync({
        file,
        folder: SUBMISSION_UPLOAD_CONFIG.folder,
      });
      if (uploaded?.url) {
        setFileUrl(uploaded.url);
        setFileName(file.name);
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to upload file."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await submitMutation.mutateAsync({
        id: assignment._id,
        payload: {
          studentId: studentId || undefined,
          studentName,
          studentEmail: studentEmail || undefined,
          submissionLink: reportLink.trim(),
          submissionAttachment: fileUrl || undefined,
          submissionNotes: reportNotes.trim(),
        },
      });
      setSuccessMsg(SUBMISSION_UPLOAD_CONFIG.successMessage);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to turn in assignment."
      );
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <AssignmentDetailHeader
        assignment={assignment}
        myStatus={myStatus}
        scoreLabel={mySubmission?.score}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <AssignmentInstructionsCard
          assignment={assignment}
          submission={mySubmission}
        />

        <AssignmentSubmissionCard
          reportLink={reportLink}
          onReportLinkChange={setReportLink}
          reportNotes={reportNotes}
          onReportNotesChange={setReportNotes}
          fileUrl={fileUrl}
          fileName={fileName}
          onClearFile={() => {
            setFileUrl("");
            setFileName("");
          }}
          onFileUpload={handleFileUpload}
          isUploading={uploadMutation.isPending}
          isSubmitting={submitMutation.isPending}
          hasExistingSubmission={Boolean(mySubmission)}
          successMsg={successMsg}
          errorMsg={errorMsg}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
