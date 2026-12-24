"use client";

import React, { useState, useMemo } from "react";
import { CheckCircle2 } from "lucide-react";
import type { AssignmentItem } from "@/lib/api/types";
import { useInstructorScope } from "@/hooks/useInstructorScope";
import {
  useCreateAssignmentMutation,
  useUpdateAssignmentMutation,
  useDeleteAssignmentMutation,
  useGradeSubmissionMutation,
  useUploadMutation,
} from "@/hooks/api";
import {
  DEFAULT_ASSIGNMENT_FORM,
  INSTRUCTOR_ASSIGNMENT_UPLOAD,
  type AssignmentFormState,
} from "@/constants/instructor/assignments";
import { InstructorAssignmentsHeader } from "./(components)/InstructorAssignmentsHeader";
import {
  InstructorAssignmentsListCard,
  extractEntityId,
} from "./(components)/InstructorAssignmentsListCard";
import { CreateAssignmentModal } from "./(components)/CreateAssignmentModal";
import { EditAssignmentModal } from "./(components)/EditAssignmentModal";
import {
  ReviewSubmissionsModal,
  type GradeDraft,
} from "./(components)/ReviewSubmissionsModal";
import { DeleteAssignmentModal } from "./(components)/DeleteAssignmentModal";

export default function InstructorAssignmentsPage() {
  const { authName, myPrograms, myAssignments, myEnrollments, isLoading } =
    useInstructorScope();

  const createMutation = useCreateAssignmentMutation();
  const updateMutation = useUpdateAssignmentMutation();
  const deleteMutation = useDeleteAssignmentMutation();
  const gradeMutation = useGradeSubmissionMutation();
  const uploadMutation = useUploadMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<AssignmentFormState>(
    DEFAULT_ASSIGNMENT_FORM
  );

  const [editingItem, setEditingItem] = useState<AssignmentItem | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<AssignmentItem | null>(null);

  const [gradeDrafts, setGradeDrafts] = useState<Record<string, GradeDraft>>(
    {}
  );

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const reviewingAssignment = useMemo(
    () => myAssignments.find((a) => a._id === reviewingId) || null,
    [myAssignments, reviewingId]
  );

  const filtered = useMemo(() => {
    return myAssignments.filter((item) => {
      const cid = extractEntityId(item.courseId || item.programId);
      const cName = item.courseTitle || item.course || "";
      if (
        courseFilter !== "all" &&
        cid !== courseFilter &&
        cName !== courseFilter
      ) {
        return false;
      }
      if (
        topicFilter !== "all" &&
        (item.topic || "Homework") !== topicFilter
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          cName.toLowerCase().includes(q) ||
          (item.description || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myAssignments, courseFilter, topicFilter, searchQuery]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title.trim()) return;

    const chosenProg =
      myPrograms.find((p) => p._id === createForm.courseId) || myPrograms[0];
    if (!chosenProg) return;

    await createMutation.mutateAsync({
      title: createForm.title.trim(),
      topic: createForm.topic || DEFAULT_ASSIGNMENT_FORM.topic,
      courseId: chosenProg._id,
      programId: chosenProg._id,
      course: chosenProg.title,
      courseTitle: chosenProg.title,
      dueDate: createForm.dueDate || "No due date",
      maxPoints: Number(createForm.maxPoints) || DEFAULT_ASSIGNMENT_FORM.maxPoints,
      referenceUrl: createForm.referenceUrl.trim(),
      attachmentUrl: createForm.attachmentUrl.trim(),
      attachmentName: createForm.attachmentName.trim(),
      description: createForm.description.trim(),
      advisorName: authName,
      status: "assigned",
    });

    showNotice(`Posted "${createForm.title.trim()}" to ${chosenProg.title}.`);
    setIsCreateOpen(false);
    setUploadError(null);
    setCreateForm({
      ...DEFAULT_ASSIGNMENT_FORM,
      courseId: myPrograms[0]?._id || "",
    });
  };

  const handleAttachmentUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "create" | "edit"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const uploaded = await uploadMutation.mutateAsync({
        file,
        folder: INSTRUCTOR_ASSIGNMENT_UPLOAD.folder,
      });
      if (uploaded?.url) {
        if (target === "create") {
          setCreateForm((prev) => ({
            ...prev,
            attachmentUrl: uploaded.url,
            attachmentName: file.name,
          }));
        } else if (editingItem) {
          setEditingItem({
            ...editingItem,
            attachmentUrl: uploaded.url,
            attachmentName: file.name,
          });
        }
      }
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload file."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const chosenProg = myPrograms.find(
      (p) =>
        p._id ===
          extractEntityId(editingItem.courseId || editingItem.programId) ||
        p.title === editingItem.courseTitle
    );

    await updateMutation.mutateAsync({
      id: editingItem._id,
      payload: {
        title: editingItem.title.trim(),
        topic: editingItem.topic || DEFAULT_ASSIGNMENT_FORM.topic,
        courseId: chosenProg?._id || editingItem.courseId,
        programId: chosenProg?._id || editingItem.programId,
        course:
          chosenProg?.title || editingItem.courseTitle || editingItem.course,
        courseTitle:
          chosenProg?.title || editingItem.courseTitle || editingItem.course,
        dueDate: editingItem.dueDate,
        maxPoints:
          Number(editingItem.maxPoints) || DEFAULT_ASSIGNMENT_FORM.maxPoints,
        referenceUrl: editingItem.referenceUrl || "",
        attachmentUrl: editingItem.attachmentUrl || "",
        attachmentName: editingItem.attachmentName || "",
        description: editingItem.description || "",
      },
    });

    showNotice(`Updated "${editingItem.title}".`);
    setEditingItem(null);
  };

  const handleReturnGrade = async (
    assignmentId: string,
    submissionId: string
  ) => {
    const draft = gradeDrafts[submissionId];
    if (!draft) return;

    await gradeMutation.mutateAsync({
      assignmentId,
      submissionId,
      payload: {
        score: draft.score.trim(),
        feedback: draft.feedback.trim(),
      },
    });
    showNotice("Grade & feedback returned to student!");
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    await deleteMutation.mutateAsync(deletingItem._id);
    showNotice(`Deleted "${deletingItem.title}".`);
    setDeletingItem(null);
  };

  const openReviewDrawer = (item: AssignmentItem) => {
    const drafts: Record<string, GradeDraft> = {};
    (item.submissions || []).forEach((sub) => {
      if (sub._id) {
        drafts[sub._id] = {
          score: sub.score || "",
          feedback: sub.feedback || "",
        };
      }
    });
    setGradeDrafts(drafts);
    setReviewingId(item._id);
  };

  const totalTurnedIn = myAssignments.reduce(
    (sum, a) => sum + (a.submissions?.length || 0),
    0
  );
  const totalGraded = myAssignments.reduce(
    (sum, a) =>
      sum + (a.submissions || []).filter((s) => s.status === "reviewed").length,
    0
  );
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      <InstructorAssignmentsHeader
        hasPrograms={myPrograms.length > 0}
        onOpenCreate={() => {
          setCreateForm((prev) => ({
            ...prev,
            courseId: prev.courseId || myPrograms[0]?._id || "",
          }));
          setIsCreateOpen(true);
        }}
        kpiValues={{
          posted: myAssignments.length,
          submissions: totalTurnedIn,
          graded: totalGraded,
        }}
      />

      <InstructorAssignmentsListCard
        assignments={filtered}
        programs={myPrograms}
        enrollments={myEnrollments}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        courseFilter={courseFilter}
        onCourseFilterChange={setCourseFilter}
        topicFilter={topicFilter}
        onTopicFilterChange={setTopicFilter}
        onReview={openReviewDrawer}
        onEdit={(item) => setEditingItem({ ...item })}
        onDelete={setDeletingItem}
      />

      {isCreateOpen && (
        <CreateAssignmentModal
          programs={myPrograms}
          form={createForm}
          onFormChange={setCreateForm}
          uploadError={uploadError}
          isUploading={uploadMutation.isPending}
          isSaving={isSaving}
          onFileUpload={(e) => handleAttachmentUpload(e, "create")}
          onSubmit={handleCreateSubmit}
          onClose={() => setIsCreateOpen(false)}
        />
      )}

      {reviewingAssignment && (
        <ReviewSubmissionsModal
          assignment={reviewingAssignment}
          enrollments={myEnrollments}
          gradeDrafts={gradeDrafts}
          onDraftChange={(subId, draft) =>
            setGradeDrafts((prev) => ({ ...prev, [subId]: draft }))
          }
          isGrading={gradeMutation.isPending}
          onReturnGrade={handleReturnGrade}
          onClose={() => setReviewingId(null)}
        />
      )}

      {editingItem && (
        <EditAssignmentModal
          item={editingItem}
          onChange={setEditingItem}
          isUploading={uploadMutation.isPending}
          isSaving={isSaving}
          onFileUpload={(e) => handleAttachmentUpload(e, "edit")}
          onSubmit={handleEditSubmit}
          onClose={() => setEditingItem(null)}
        />
      )}

      {deletingItem && (
        <DeleteAssignmentModal
          item={deletingItem}
          isDeleting={deleteMutation.isPending}
          onConfirm={handleDeleteConfirm}
          onClose={() => setDeletingItem(null)}
        />
      )}
    </div>
  );
}
