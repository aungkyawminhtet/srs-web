"use client";

import React, { useState } from "react";
import {
  Search,
  Upload,
  CheckCircle2,
  X,
  Send,
  FileCheck2,
  Link as LinkIcon,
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
import { useMyAssignmentsQuery, useSubmitAssignmentMutation } from "@/hooks/api";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

export default function AssignmentsPage() {
  const { data: serverAssignments, isLoading } = useMyAssignmentsQuery();
  const submitMutation = useSubmitAssignmentMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);

  const [reportLink, setReportLink] = useState("");
  const [reportNotes, setReportNotes] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const assignments = serverAssignments ?? [];

  const filtered = assignments.filter((item) => {
    if (statusFilter === "pending") {
      if (!["assigned", "pending", "missing", "late"].includes(item.status)) return false;
    } else if (statusFilter === "submitted") {
      if (!["done", "submitted", "graded"].includes(item.status)) return false;
    } else if (statusFilter !== "all" && item.status !== statusFilter) {
      return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.courseTitle || item.course || "").toLowerCase().includes(q) ||
      (item.advisorName || "").toLowerCase().includes(q)
    );
  });

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const auth = getStoredAuth();
      await submitMutation.mutateAsync({
        id: selectedAssignment._id,
        payload: {
          studentId: auth?._id,
          studentName: auth?.name || "Student",
          submissionLink: reportLink.trim(),
          submissionAttachment: filePreview || undefined,
          submissionNotes: reportNotes.trim(),
        },
      });

      setSuccessMsg("Submitted to advisor.");
      setTimeout(() => {
        setSelectedAssignment(null);
        setReportLink("");
        setReportNotes("");
        setFilePreview(null);
        setFileName("");
        setSuccessMsg(null);
      }, 900);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to submit assignment.");
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Assignments
        </h1>
      </div>

      {/* Assignments Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search assignment, course, advisor..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "pending", label: "Pending" },
              { value: "submitted", label: "Submitted / Graded" },
            ]}
          />
        </TableToolbar>

        <Table className="text-xs">
          <TableHeader className="bg-slate-50/75">
            <TableRow>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">Assignment</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Course</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Advisor</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Due Date</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Status / Grade</TableHead>
              <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="py-4 px-4"><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-36" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-4 text-right"><Skeleton className="h-8 w-24 ml-auto rounded-lg" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                  <FileCheck2 className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                  <div>No assignments found.</div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((item) => {
                const isCompleted =
                  item.status === "done" ||
                  item.status === "submitted" ||
                  item.status === "graded";

                return (
                  <TableRow key={item._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-4 px-4">
                      <div className="font-bold text-slate-900">{item.title}</div>
                      {(item.description || item.meta) && (
                        <div className="text-[11px] text-slate-500 truncate max-w-xs">
                          {item.description || item.meta}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-700">
                      {item.courseTitle || item.course}
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-600">
                      {item.advisorName || "Advisor"}
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-600">{item.dueDate}</TableCell>
                    <TableCell className="py-4 px-3">
                      <Badge
                        variant="outline"
                        className={
                          isCompleted
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                            : item.status === "missing" || item.status === "late"
                            ? "bg-rose-50 text-rose-700 border-rose-200 capitalize"
                            : "bg-amber-50 text-amber-800 border-amber-200 capitalize"
                        }
                      >
                        {item.grade ? `Graded: ${item.grade}` : item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedAssignment(item)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          isCompleted
                            ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                            : "bg-[#0A5C4C] hover:bg-[#08483B] text-white"
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isCompleted ? "Update" : "Submit"}</span>
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <TablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      {/* Submission & Feedback Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setSelectedAssignment(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-8">
              <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200">
                {selectedAssignment.courseTitle || selectedAssignment.course}
              </Badge>
              <h2 className="text-xl font-black text-[#0B1E2B] font-display mt-2">
                {selectedAssignment.title}
              </h2>
              {selectedAssignment.feedback && (
                <div className="mt-3 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
                  <strong>Instructor Feedback:</strong> {selectedAssignment.feedback}
                </div>
              )}
            </div>

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleReportSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-[#0A5C4C]" />
                  <span>Solution Link (Google Docs, GitHub, Drive)</span>
                </label>
                <input
                  type="url"
                  value={reportLink}
                  onChange={(e) => setReportLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  Attach File or Screenshot
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-[#0A5C4C]/50 rounded-2xl p-4 text-center cursor-pointer relative bg-slate-50/50">
                  <input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx,.zip"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {filePreview ? (
                    <span className="font-bold text-[#0A5C4C]">{fileName}</span>
                  ) : (
                    <span className="text-slate-500">Click to select file or image</span>
                  )}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Notes</label>
                <textarea
                  rows={3}
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder="Add notes or questions for your instructor..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAssignment(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    submitMutation.isPending || (!reportLink.trim() && !filePreview && !reportNotes.trim())
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitMutation.isPending ? "Submitting..." : "Submit"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
