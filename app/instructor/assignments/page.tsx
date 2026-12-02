"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  CheckCircle2,
  X,
  Edit2,
  Trash2,
  FileCheck2,
  AlertTriangle,
  Loader2,
  ExternalLink,
  Calendar,
  Award,
  Link as LinkIcon,
  ClipboardCheck,
  MessageSquare,
  Upload,
  Paperclip,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { AssignmentItem } from "@/lib/api/types";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";
import { useInstructorScope } from "@/hooks/useInstructorScope";
import {
  useCreateAssignmentMutation,
  useUpdateAssignmentMutation,
  useDeleteAssignmentMutation,
  useGradeSubmissionMutation,
  useUploadMutation,
} from "@/hooks/api";

const TOPIC_OPTIONS = ["Homework", "Lab", "Quiz", "Project", "Reading", "Exam Prep"];

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

export default function InstructorAssignmentsPage() {
  const {
    authName,
    myPrograms,
    myAssignments,
    myEnrollments,
    isLoading,
  } = useInstructorScope();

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
  const [createForm, setCreateForm] = useState({
    title: "",
    courseId: "",
    topic: "Homework",
    dueDate: "",
    maxPoints: 100,
    referenceUrl: "",
    attachmentUrl: "",
    attachmentName: "",
    description: "",
  });

  const [editingItem, setEditingItem] = useState<AssignmentItem | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<AssignmentItem | null>(null);

  // Per-submission inline grade inputs keyed by submission._id
  const [gradeDrafts, setGradeDrafts] = useState<
    Record<string, { score: string; feedback: string }>
  >({});

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const getEnrolledStudentsForCourse = (assignment: AssignmentItem) => {
    const cid = extractId(assignment.courseId || assignment.programId);
    const cTitleLower = (assignment.courseTitle || assignment.course || "").toLowerCase();
    const seen = new Set<string>();
    const students: Array<{ name: string; email: string }> = [];

    for (const enr of myEnrollments) {
      const pid = extractId(enr.programId);
      const matches =
        (cid && pid === cid) ||
        (cTitleLower && enr.programTitle?.toLowerCase() === cTitleLower);
      if (!matches) continue;
      const email = (enr.studentEmail || "").toLowerCase().trim();
      const key = email || enr.studentName || enr._id;
      if (seen.has(key)) continue;
      seen.add(key);
      students.push({
        name: enr.studentName || email.split("@")[0] || "Student",
        email,
      });
    }
    return students;
  };

  const reviewingAssignment = useMemo(
    () => myAssignments.find((a) => a._id === reviewingId) || null,
    [myAssignments, reviewingId]
  );

  const filtered = useMemo(() => {
    return myAssignments.filter((item) => {
      const cid = extractId(item.courseId || item.programId);
      const cName = item.courseTitle || item.course || "";
      if (courseFilter !== "all" && cid !== courseFilter && cName !== courseFilter) {
        return false;
      }
      if (topicFilter !== "all" && (item.topic || "Homework") !== topicFilter) {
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
      topic: createForm.topic || "Homework",
      courseId: chosenProg._id,
      programId: chosenProg._id,
      course: chosenProg.title,
      courseTitle: chosenProg.title,
      dueDate: createForm.dueDate || "No due date",
      maxPoints: Number(createForm.maxPoints) || 100,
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
      title: "",
      courseId: myPrograms[0]?._id || "",
      topic: "Homework",
      dueDate: "",
      maxPoints: 100,
      referenceUrl: "",
      attachmentUrl: "",
      attachmentName: "",
      description: "",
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
        folder: "assignments",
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
    } catch (err: any) {
      setUploadError(err?.message || "Failed to upload file.");
    } finally {
      e.target.value = "";
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const chosenProg = myPrograms.find(
      (p) =>
        p._id === extractId(editingItem.courseId || editingItem.programId) ||
        p.title === editingItem.courseTitle
    );

    await updateMutation.mutateAsync({
      id: editingItem._id,
      payload: {
        title: editingItem.title.trim(),
        topic: editingItem.topic || "Homework",
        courseId: chosenProg?._id || editingItem.courseId,
        programId: chosenProg?._id || editingItem.programId,
        course: chosenProg?.title || editingItem.courseTitle || editingItem.course,
        courseTitle: chosenProg?.title || editingItem.courseTitle || editingItem.course,
        dueDate: editingItem.dueDate,
        maxPoints: Number(editingItem.maxPoints) || 100,
        referenceUrl: editingItem.referenceUrl || "",
        attachmentUrl: editingItem.attachmentUrl || "",
        attachmentName: editingItem.attachmentName || "",
        description: editingItem.description || "",
      },
    });

    showNotice(`Updated "${editingItem.title}".`);
    setEditingItem(null);
  };

  const handleReturnGrade = async (assignmentId: string, submissionId: string) => {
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
    const drafts: Record<string, { score: string; feedback: string }> = {};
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

  const hasFilters =
    Boolean(searchQuery.trim()) || courseFilter !== "all" || topicFilter !== "all";
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            Classwork &amp; Assignments
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Post assignments to your connected courses, track turned-in work, and return grades with feedback.
          </p>
        </div>

        <button
          type="button"
          disabled={myPrograms.length === 0}
          onClick={() => {
            setCreateForm((prev) => ({
              ...prev,
              courseId: prev.courseId || myPrograms[0]?._id || "",
            }));
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Assignment</span>
        </button>
      </div>

      {/* 3 Classroom KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Posted Assignments
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {myAssignments.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Student Submissions
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1 font-display">
            {totalTurnedIn}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Graded &amp; Returned
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {totalGraded}
          </div>
        </div>
      </div>

      {/* Course Filter Pills + Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search classwork title, instructions..."
            />
          }
          showReset={hasFilters}
          onReset={() => {
            setSearchQuery("");
            setCourseFilter("all");
            setTopicFilter("all");
          }}
        >
          <FilterSelect
            label="Course"
            value={courseFilter}
            onChange={setCourseFilter}
            options={[
              { value: "all", label: "All My Courses" },
              ...myPrograms.map((p) => ({ value: p._id, label: p.title })),
            ]}
          />
          <FilterSelect
            label="Topic"
            value={topicFilter}
            onChange={setTopicFilter}
            options={[
              { value: "all", label: "All Topics" },
              ...TOPIC_OPTIONS.map((t) => ({ value: t, label: t })),
            ]}
          />
        </TableToolbar>

        {/* Classroom-style Assignment Cards List */}
        <div className="p-4 sm:p-5 space-y-3.5">
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))
          ) : myPrograms.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-slate-500">
              <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No courses assigned yet</p>
              <p className="text-xs text-slate-400">
                Once Admin connects a Program to your account, you can post assignments here.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-slate-500">
              <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No assignments posted yet</p>
              <p className="text-xs text-slate-400">
                Click &quot;Create Assignment&quot; above to assign work to your enrolled students.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const enrolledForCourse = getEnrolledStudentsForCourse(item);
              const submissions = item.submissions ?? [];
              const turnedInCount = submissions.length;
              const gradedCount = submissions.filter((s) => s.status === "reviewed").length;
              const notTurnedInCount = Math.max(0, enrolledForCourse.length - turnedInCount);

              return (
                <div
                  key={item._id}
                  className="rounded-2xl border border-slate-200/90 hover:border-[#0A5C4C]/40 bg-slate-50/40 hover:bg-white p-4 sm:p-5 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200/80 text-[11px] font-bold"
                      >
                        {item.topic || "Homework"}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="bg-white text-slate-700 border-slate-200 text-[11px] font-semibold"
                      >
                        {item.courseTitle || item.course}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Due: {item.dueDate}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                        <Award className="w-3 h-3 text-slate-400" />
                        {item.maxPoints ?? 100} pts
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-[#0B1E2B] font-display">
                      {item.title}
                    </h3>

                    {(item.description || item.meta) && (
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description || item.meta}
                      </p>
                    )}

                    {item.referenceUrl && (
                      <a
                        href={item.referenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0A5C4C] hover:underline pt-0.5"
                      >
                        <LinkIcon className="w-3 h-3" />
                        <span>Reference material</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {/* Classroom-style Turned In / Assigned / Graded counters + Actions */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-3 lg:pt-0 lg:pl-5">
                    <div className="flex items-center gap-4 text-center">
                      <div>
                        <div className="text-lg font-black text-[#0A5C4C] font-display leading-none">
                          {turnedInCount}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-400 uppercase mt-1">
                          Turned in
                        </div>
                      </div>
                      <div className="w-px h-7 bg-slate-200" />
                      <div>
                        <div className="text-lg font-black text-slate-700 font-display leading-none">
                          {notTurnedInCount}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-400 uppercase mt-1">
                          Assigned
                        </div>
                      </div>
                      <div className="w-px h-7 bg-slate-200" />
                      <div>
                        <div className="text-lg font-black text-emerald-700 font-display leading-none">
                          {gradedCount}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-400 uppercase mt-1">
                          Graded
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 ml-auto">
                      <button
                        type="button"
                        onClick={() => openReviewDrawer(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold cursor-pointer transition-colors"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>Review Work</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...item })}
                        className="p-2 hover:bg-emerald-50 rounded-xl text-emerald-700 cursor-pointer"
                        title="Edit Assignment"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        className="p-2 hover:bg-rose-50 rounded-xl text-rose-600 cursor-pointer"
                        title="Delete Assignment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* --- CREATE ASSIGNMENT MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h2 className="text-lg font-black text-[#0B1E2B] font-display">
                  Create Assignment
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Students enrolled in the selected course will receive this assignment immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Assign to Course <span className="text-rose-500">*</span>
                  </label>
                  <FormSelect
                    value={createForm.courseId}
                    onChange={(val) => setCreateForm({ ...createForm, courseId: val })}
                    options={myPrograms.map((p) => ({
                      value: p._id,
                      label: p.title,
                      description: p.subject || "Program",
                    }))}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Assignment Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.title}
                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                    placeholder="e.g. Week 3 Lab: SQL JOINs & Normalization"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Topic</label>
                  <FormSelect
                    value={createForm.topic}
                    onChange={(val) => setCreateForm({ ...createForm, topic: val })}
                    options={TOPIC_OPTIONS.map((t) => ({ value: t, label: t }))}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Points</label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={createForm.maxPoints}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, maxPoints: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={createForm.dueDate}
                    onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Reference Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={createForm.referenceUrl}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, referenceUrl: e.target.value })
                    }
                    placeholder="https://docs.google.com/..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Instructions &amp; Rubric
                </label>
                <textarea
                  rows={4}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, description: e.target.value })
                  }
                  placeholder="Enter instructions"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  Attach File (Video, PDF, Image)
                </label>
                {uploadError && (
                  <p className="text-[11px] font-semibold text-rose-600 mb-1.5">
                    {uploadError}
                  </p>
                )}
                {createForm.attachmentUrl ? (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800">
                    <a
                      href={createForm.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold truncate hover:underline"
                    >
                      <Paperclip className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {createForm.attachmentName || "Attached file"}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setCreateForm((prev) => ({
                          ...prev,
                          attachmentUrl: "",
                          attachmentName: "",
                        }))
                      }
                      className="text-rose-600 hover:underline font-bold shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-200 hover:border-sky-400 rounded-2xl p-4 text-center cursor-pointer relative bg-slate-50/50 transition-colors">
                    <input
                      type="file"
                      accept="image/*,application/pdf,video/*,.doc,.docx,.ppt,.pptx,.zip"
                      onChange={(e) => handleAttachmentUpload(e, "create")}
                      disabled={uploadMutation.isPending}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <div className="flex flex-col items-center gap-1 text-slate-500">
                      {uploadMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                      ) : (
                        <Upload className="w-4 h-4 text-sky-600" />
                      )}
                      <span className="font-semibold text-slate-700">
                        {uploadMutation.isPending
                          ? "Uploading file..."
                          : "Click to upload Video, PDF, or Image"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        MP4, WebM, PDF, PNG, JPG, DOCX up to 100MB
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Assign to Class</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- CLASSROOM REVIEW & GRADE STUDENT WORK MODAL --- */}
      {reviewingAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto my-6 space-y-5">
            <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200 text-[11px]">
                    {reviewingAssignment.topic || "Homework"}
                  </Badge>
                  <span className="text-xs text-slate-500 font-medium">
                    {reviewingAssignment.courseTitle || reviewingAssignment.course} · Max{" "}
                    {reviewingAssignment.maxPoints ?? 100} pts
                  </span>
                </div>
                <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                  {reviewingAssignment.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewingId(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Turned-In Submissions with Inline Grading */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Turned-In Work ({reviewingAssignment.submissions?.length ?? 0})
              </h3>

              {!reviewingAssignment.submissions ||
              reviewingAssignment.submissions.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-400">
                  No students have turned in work for this assignment yet.
                </div>
              ) : (
                reviewingAssignment.submissions.map((sub, idx) => {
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
                            {isReviewed ? `Graded: ${sub.score || "Done"}` : "Turned in"}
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

                      {/* Inline Grading Controls */}
                      {sub._id && (
                        <div className="pt-2.5 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                          <div className="sm:col-span-3">
                            <label className="text-[11px] font-bold text-slate-600 block mb-1">
                              Score / {reviewingAssignment.maxPoints ?? 100}
                            </label>
                            <input
                              type="text"
                              value={draft.score}
                              onChange={(e) =>
                                setGradeDrafts((prev) => ({
                                  ...prev,
                                  [subId]: { ...draft, score: e.target.value },
                                }))
                              }
                              placeholder={`e.g. 92/${reviewingAssignment.maxPoints ?? 100}`}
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
                                setGradeDrafts((prev) => ({
                                  ...prev,
                                  [subId]: { ...draft, feedback: e.target.value },
                                }))
                              }
                              placeholder="Great structure, check edge cases..."
                              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <button
                              type="button"
                              disabled={gradeMutation.isPending}
                              onClick={() => handleReturnGrade(reviewingAssignment._id, sub._id!)}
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

            {/* Enrolled Students Not Yet Turned In */}
            {(() => {
              const submittedEmails = new Set(
                (reviewingAssignment.submissions || [])
                  .map((s) => (s.studentEmail || "").toLowerCase())
                  .filter(Boolean)
              );
              const missingStudents = getEnrolledStudentsForCourse(reviewingAssignment).filter(
                (st) => !st.email || !submittedEmails.has(st.email)
              );
              if (missingStudents.length === 0) return null;

              return (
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
                          <div className="font-bold text-slate-800 truncate">{st.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{st.email}</div>
                        </div>
                        {st.email && (
                          <Link
                            href={`/instructor/messages?student=${encodeURIComponent(st.email)}`}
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
              );
            })()}
          </div>
        </div>
      )}

      {/* --- EDIT ASSIGNMENT MODAL --- */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-lg font-black text-[#0B1E2B] font-display">
                Edit Assignment
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Topic</label>
                  <FormSelect
                    value={editingItem.topic || "Homework"}
                    onChange={(val) => setEditingItem({ ...editingItem, topic: val })}
                    options={TOPIC_OPTIONS.map((t) => ({ value: t, label: t }))}
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Points</label>
                  <input
                    type="number"
                    value={editingItem.maxPoints ?? 100}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, maxPoints: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editingItem.dueDate}
                    onChange={(e) => setEditingItem({ ...editingItem, dueDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Reference Link</label>
                  <input
                    type="url"
                    value={editingItem.referenceUrl || ""}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, referenceUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instructions</label>
                <textarea
                  rows={3}
                  value={editingItem.description || ""}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  Attach File (Video, PDF, Image)
                </label>
                {editingItem.attachmentUrl ? (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800">
                    <a
                      href={editingItem.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold truncate hover:underline"
                    >
                      <Paperclip className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {editingItem.attachmentName || "Attached file"}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingItem({
                          ...editingItem,
                          attachmentUrl: "",
                          attachmentName: "",
                        })
                      }
                      className="text-rose-600 hover:underline font-bold shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-200 hover:border-sky-400 rounded-2xl p-3.5 text-center cursor-pointer relative bg-slate-50/50 transition-colors">
                    <input
                      type="file"
                      accept="image/*,application/pdf,video/*,.doc,.docx,.ppt,.pptx,.zip"
                      onChange={(e) => handleAttachmentUpload(e, "edit")}
                      disabled={uploadMutation.isPending}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <span className="text-slate-600 font-semibold">
                      {uploadMutation.isPending
                        ? "Uploading file..."
                        : "Click to upload Video, PDF, or Image"}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE MODAL --- */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Assignment</h3>
            <p className="text-xs text-slate-500 mt-1">
              Delete <strong className="text-slate-800">{deletingItem.title}</strong>?
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
