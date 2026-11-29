"use client";

import React, { useState, useMemo } from "react";
import {
  Plus,
  Search,
  CheckCircle2,
  X,
  Eye,
  Edit2,
  Trash2,
  FileCheck2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getStoredAuth } from "@/lib/api/client";
import type { AssignmentItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  useAssignmentsQuery,
  useCreateAssignmentMutation,
  useUpdateAssignmentMutation,
  useDeleteAssignmentMutation,
  useProgramsQuery,
} from "@/hooks/api";

export default function InstructorAssignmentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const { data: dbAssignments, isLoading } = useAssignmentsQuery();
  const { data: dbPrograms } = useProgramsQuery();
  const createMutation = useCreateAssignmentMutation();
  const updateMutation = useUpdateAssignmentMutation();
  const deleteMutation = useDeleteAssignmentMutation();

  const assignments: AssignmentItem[] = dbAssignments ?? [];
  const programs = dbPrograms ?? [];

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    courseTitle: "",
    dueDate: "",
    maxPoints: 100,
    description: "",
  });

  const [viewingItem, setViewingItem] = useState<AssignmentItem | null>(null);
  const [editingItem, setEditingItem] = useState<AssignmentItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<AssignmentItem | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const courseOptions = useMemo(() => {
    const fromPrograms = programs.map((p) => p.title);
    const fromAssignments = assignments.map((a) => a.courseTitle || a.course || "");
    return Array.from(new Set([...fromPrograms, ...fromAssignments].filter(Boolean)));
  }, [programs, assignments]);

  const filtered = useMemo(() => {
    return assignments.filter((item) => {
      const cName = item.courseTitle || item.course || "";
      if (courseFilter !== "all" && cName !== courseFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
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
  }, [assignments, courseFilter, statusFilter, searchQuery]);

  // --- CREATE ---
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title.trim()) return;

    const auth = getStoredAuth();
    const chosenCourse =
      createForm.courseTitle.trim() || courseOptions[0] || "General Course";

    await createMutation.mutateAsync({
      title: createForm.title.trim(),
      course: chosenCourse,
      courseTitle: chosenCourse,
      dueDate: createForm.dueDate || "Upcoming",
      maxPoints: Number(createForm.maxPoints) || 100,
      description: createForm.description.trim(),
      advisorName: auth?.name || "Academic Instructor",
      status: "assigned",
    });

    showNotice(`Assignment "${createForm.title.trim()}" created.`);
    setIsCreateOpen(false);
    setCreateForm({
      title: "",
      courseTitle: "",
      dueDate: "",
      maxPoints: 100,
      description: "",
    });
  };

  // --- EDIT / GRADE ---
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const cName = editingItem.courseTitle || editingItem.course || "General Course";
    await updateMutation.mutateAsync({
      id: editingItem._id,
      payload: {
        title: editingItem.title.trim(),
        course: cName,
        courseTitle: cName,
        dueDate: editingItem.dueDate,
        maxPoints: Number(editingItem.maxPoints) || 100,
        description: editingItem.description || "",
        status: editingItem.status,
        grade: editingItem.grade || "",
        feedback: editingItem.feedback || "",
      },
    });

    showNotice(`Assignment "${editingItem.title}" updated.`);
    setEditingItem(null);
  };

  // --- DELETE ---
  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    await deleteMutation.mutateAsync(deletingItem._id);
    showNotice(`Assignment "${deletingItem.title}" deleted.`);
    setDeletingItem(null);
  };

  const pendingCount = assignments.filter(
    (a) => a.status === "submitted" || a.status === "assigned"
  ).length;
  const completedCount = assignments.filter(
    (a) => a.status === "done" || a.status === "graded"
  ).length;
  const hasFilters =
    Boolean(searchQuery.trim()) || courseFilter !== "all" || statusFilter !== "all";
  const pagination = usePagination(filtered, 50);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Assignments
        </h1>

        <button
          type="button"
          onClick={() => {
            setCreateForm((prev) => ({
              ...prev,
              courseTitle: prev.courseTitle || courseOptions[0] || "",
            }));
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Assignment</span>
        </button>
      </div>

      {/* 3 Clean Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Assignments
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {assignments.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Active / Submitted
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1 font-display">
            {pendingCount}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Completed &amp; Graded
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {completedCount}
          </div>
        </div>
      </div>

      {/* Full-Width Assignments Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search assignment or course..."
            />
          }
          showReset={hasFilters}
          onReset={() => {
            setSearchQuery("");
            setCourseFilter("all");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Course"
            value={courseFilter}
            onChange={setCourseFilter}
            options={[
              { value: "all", label: "All Courses" },
              ...courseOptions.map((c) => ({ value: c, label: c })),
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "assigned", label: "Assigned" },
              { value: "submitted", label: "Submitted" },
              { value: "graded", label: "Graded" },
              { value: "done", label: "Done" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Assignment</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Course</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Due Date</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Submissions</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Status</TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-48" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-32 rounded-md" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-12" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell className="py-3.5 px-4 text-right"><Skeleton className="h-7 w-20 ml-auto rounded-lg" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <FileCheck2 className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">No assignments found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((item) => (
                  <TableRow key={item._id} className="hover:bg-slate-50/60 transition-colors">
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{item.title}</div>
                      {item.grade && (
                        <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                          Score: {item.grade}
                        </div>
                      )}
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className="bg-slate-50 text-slate-700 border-slate-200 text-[11px] font-medium"
                      >
                        {item.courseTitle || item.course}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {item.dueDate}
                    </TableCell>

                    <TableCell className="py-3.5 px-4 font-semibold text-slate-700">
                      {item.submissions?.length ?? 0}
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          item.status === "done" || item.status === "graded"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : item.status === "submitted"
                            ? "bg-amber-100 text-amber-800 border-amber-200"
                            : item.status === "missing" || item.status === "late"
                            ? "bg-rose-100 text-rose-800 border-rose-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {item.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingItem(item)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingItem({
                              ...item,
                              courseTitle: item.courseTitle || item.course || "",
                            })
                          }
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 cursor-pointer"
                          title="Edit / Grade"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <TablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      {/* --- CREATE MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-lg font-black text-[#0B1E2B] font-display">
                Add Assignment
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  placeholder="e.g. Linear Equations Practice 04"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Course</label>
                  <input
                    type="text"
                    list="instructor-course-list"
                    value={createForm.courseTitle}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, courseTitle: e.target.value })
                    }
                    placeholder="Select or type course"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                  <datalist id="instructor-course-list">
                    {courseOptions.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={createForm.dueDate}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, dueDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Instructions</label>
                <textarea
                  rows={3}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, description: e.target.value })
                  }
                  placeholder="Assignment instructions and requirements..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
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
                  className="px-5 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Assignment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DETAIL MODAL --- */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                  {viewingItem.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {viewingItem.courseTitle || viewingItem.course} · Due: {viewingItem.dueDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(viewingItem.description || viewingItem.meta) && (
              <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mb-4 leading-relaxed">
                {viewingItem.description || viewingItem.meta}
              </p>
            )}

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Student Submissions ({viewingItem.submissions?.length ?? 0})
              </div>
              {viewingItem.submissions && viewingItem.submissions.length > 0 ? (
                viewingItem.submissions.map((sub, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200/80 bg-white text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{sub.studentName}</span>
                      {sub.score && (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200">
                          {sub.score}
                        </Badge>
                      )}
                    </div>
                    {sub.notes && <p className="text-slate-600">{sub.notes}</p>}
                    {sub.reportLink && (
                      <a
                        href={sub.reportLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0A5C4C] font-semibold hover:underline block"
                      >
                        Open submitted link
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-3">No submissions received yet.</p>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="px-5 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT / GRADE MODAL --- */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-lg font-black text-[#0B1E2B] font-display">
                Edit &amp; Grade Assignment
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
                  <label className="font-bold text-slate-700 block mb-1">Due Date</label>
                  <input
                    type="text"
                    value={editingItem.dueDate}
                    onChange={(e) => setEditingItem({ ...editingItem, dueDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Status</label>
                  <FormSelect
                    value={editingItem.status}
                    onChange={(val) =>
                      setEditingItem({ ...editingItem, status: val as any })
                    }
                    options={[
                      { value: "assigned", label: "Assigned" },
                      { value: "submitted", label: "Submitted" },
                      { value: "graded", label: "Graded" },
                      { value: "done", label: "Done" },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Grade / Score</label>
                  <input
                    type="text"
                    value={editingItem.grade || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, grade: e.target.value })}
                    placeholder="e.g. 95 / 100"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Course</label>
                  <input
                    type="text"
                    value={editingItem.courseTitle}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, courseTitle: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Instructor Feedback
                </label>
                <textarea
                  rows={2}
                  value={editingItem.feedback || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, feedback: e.target.value })}
                  placeholder="Optional feedback note..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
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
