"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import type { AssignmentItem } from "@/lib/api/types";
import {
  useMyAssignmentsQuery,
  useProfileQuery,
  useSubmitAssignmentMutation,
  useUploadMutation,
} from "@/hooks/api";
import { SUBMISSION_UPLOAD_CONFIG } from "@/constants/dashboard/assignments";
import { AssignmentsHeader } from "./(components)/AssignmentsHeader";
import {
  AssignmentsListCard,
  resolveStudentAssignmentStatus,
  resolveStudentSubmission,
} from "./(components)/AssignmentsListCard";
import { AssignmentQuickSubmitModal } from "./(components)/AssignmentQuickSubmitModal";

export default function AssignmentsPage() {
  const { data: session } = useSession();
  const { data: serverAssignments, isLoading } = useMyAssignmentsQuery();
  const submitMutation = useSubmitAssignmentMutation();
  const uploadMutation = useUploadMutation();

  const [hasToken, setHasToken] = useState(false);
  const [storedEmail, setStoredEmail] = useState("");
  const [storedId, setStoredId] = useState("");
  const [storedName, setStoredName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAssignment, setSelectedAssignment] =
    useState<AssignmentItem | null>(null);

  const [reportLink, setReportLink] = useState("");
  const [reportNotes, setReportNotes] = useState("");
  const [fileUrl, setFileUrl] = useState<string>("");
  const [fileName, setFileName] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const auth = getStoredAuth();
      setStoredEmail((auth?.email || "").toLowerCase().trim());
      setStoredId(auth?._id || "");
      setStoredName(auth?.name || "");
      setHasToken(Boolean(getAuthToken()));
    };
    sync();
    window.addEventListener("auth-session-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth-session-updated", sync);
      window.removeEventListener("storage", sync);
    };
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

  const assignments = serverAssignments ?? [];

  const filtered = assignments.filter((item) => {
    const myStatus = resolveStudentAssignmentStatus(
      item,
      studentEmail,
      studentId
    );
    if (statusFilter === "pending" && myStatus !== "assigned") return false;
    if (statusFilter === "submitted" && myStatus === "assigned") return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.courseTitle || item.course || "").toLowerCase().includes(q) ||
      (item.topic || "").toLowerCase().includes(q)
    );
  });

  const openAssignmentModal = (item: AssignmentItem) => {
    const mySub = resolveStudentSubmission(item, studentEmail, studentId);
    setSelectedAssignment(item);
    setReportLink(mySub?.reportLink || "");
    setReportNotes(mySub?.notes || "");
    setFileUrl(mySub?.reportFileUrl || "");
    setFileName(mySub?.reportFileUrl ? "Previously attached file" : "");
    setSuccessMsg(null);
    setErrorMsg(null);
  };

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

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await submitMutation.mutateAsync({
        id: selectedAssignment._id,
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
      setTimeout(() => {
        setSelectedAssignment(null);
        setSuccessMsg(null);
      }, 900);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to turn in assignment."
      );
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <AssignmentsHeader />

      <AssignmentsListCard
        assignments={filtered}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        studentEmail={studentEmail}
        studentId={studentId}
        onQuickSubmit={openAssignmentModal}
      />

      {selectedAssignment && (
        <AssignmentQuickSubmitModal
          assignment={selectedAssignment}
          existingSubmission={resolveStudentSubmission(
            selectedAssignment,
            studentEmail,
            studentId
          )}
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
          successMsg={successMsg}
          errorMsg={errorMsg}
          onSubmit={handleReportSubmit}
          onClose={() => setSelectedAssignment(null)}
        />
      )}
    </div>
  );
}
