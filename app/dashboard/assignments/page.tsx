"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Upload,
  CheckCircle2,
  X,
  Send,
  FileCheck2,
  Link as LinkIcon,
  ExternalLink,
  Award,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getStoredAuth } from "@/lib/api/client";
import type { AssignmentItem } from "@/lib/api/types";
import { useMyAssignmentsQuery, useSubmitAssignmentMutation } from "@/hooks/api";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

export default function AssignmentsPage() {
  const { data: serverAssignments, isLoading } = useMyAssignmentsQuery();
  const submitMutation = useSubmitAssignmentMutation();

  const [studentEmail, setStudentEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null);

  const [reportLink, setReportLink] = useState("");
  const [reportNotes, setReportNotes] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const auth = getStoredAuth();
    if (auth?.email) setStudentEmail(auth.email.toLowerCase().trim());
    if (auth?._id) setStudentId(auth._id);
  }, []);

  const assignments = serverAssignments ?? [];

  const getMySubmission = (item: AssignmentItem) => {
    return (item.submissions || []).find((s) => {
      if (studentEmail && s.studentEmail && s.studentEmail.toLowerCase() === studentEmail) {
        return true;
      }
      if (studentId && s.studentId && String(s.studentId) === String(studentId)) {
        return true;
      }
      return false;
    });
  };

  const getMyStatus = (item: AssignmentItem): "assigned" | "turned_in" | "graded" => {
    const mySub = getMySubmission(item);
    if (mySub?.status === "reviewed") return "graded";
    if (mySub) return "turned_in";
    return "assigned";
  };

  const filtered = assignments.filter((item) => {
    const myStatus = getMyStatus(item);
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

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  const openAssignmentModal = (item: AssignmentItem) => {
    const mySub = getMySubmission(item);
    setSelectedAssignment(item);
    setReportLink(mySub?.reportLink || "");
    setReportNotes(mySub?.notes || "");
    setFilePreview(mySub?.reportFileUrl || null);
    setFileName(mySub?.reportFileUrl ? "Previously attached file" : "");
    setSuccessMsg(null);
    setErrorMsg(null);
  };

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
          studentEmail: auth?.email?.toLowerCase().trim(),
          submissionLink: reportLink.trim(),
          submissionAttachment: filePreview || undefined,
          submissionNotes: reportNotes.trim(),
        },
      });

      setSuccessMsg("Turned in to your instructor!");
      setTimeout(() => {
        setSelectedAssignment(null);
        setSuccessMsg(null);
      }, 900);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to turn in assignment.");
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            Classwork &amp; Assignments
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View assignments posted for your enrolled courses, turn in work, and check grades.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search assignment, course, topic..."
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
              { value: "pending", label: "Assigned (To Do)" },
              { value: "submitted", label: "Turned In / Graded" },
            ]}
          />
        </TableToolbar>

        <div className="p-4 sm:p-5 space-y-3.5">
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-slate-400">
              <FileCheck2 className="w-8 h-8 mx-auto text-slate-300" />
              <div className="text-sm font-bold text-slate-700">No assignments yet</div>
              <p className="text-xs text-slate-400">
                Assignments posted by your instructors for enrolled courses will appear here.
              </p>
              <Link
                href="/dashboard/enrollment"
                className="inline-block mt-1 text-xs font-bold text-[#0A5C4C] hover:underline"
              >
                Browse &amp; Enroll in Programs →
              </Link>
            </div>
          ) : (
            filtered.map((item) => {
              const mySub = getMySubmission(item);
              const myStatus = getMyStatus(item);

              return (
                <div
                  key={item._id}
                  className="rounded-2xl border border-slate-200/90 hover:border-[#0A5C4C]/40 bg-slate-50/40 hover:bg-white p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200 text-[11px] font-bold"
                      >
                        {item.topic || "Homework"}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-600">
                        {item.courseTitle || item.course}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Due: {item.dueDate}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Award className="w-3 h-3 text-slate-400" />
                        {item.maxPoints ?? 100} pts
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-[#0B1E2B] font-display">
                      {item.title}
                    </h3>

                    {(item.description || item.meta) && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {item.description || item.meta}
                      </p>
                    )}

                    {mySub?.feedback && (
                      <div className="mt-2 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-xs text-emerald-900">
                        <strong>Instructor Feedback:</strong> {mySub.feedback}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                    <Badge
                      variant="outline"
                      className={
                        myStatus === "graded"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold"
                          : myStatus === "turned_in"
                          ? "bg-sky-50 text-sky-800 border-sky-200 font-bold"
                          : "bg-amber-50 text-amber-800 border-amber-200 font-bold"
                      }
                    >
                      {myStatus === "graded"
                        ? `Graded: ${mySub?.score || "Done"}`
                        : myStatus === "turned_in"
                        ? "Turned in"
                        : "Assigned"}
                    </Badge>

                    <button
                      type="button"
                      onClick={() => openAssignmentModal(item)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        myStatus === "assigned"
                          ? "bg-[#0A5C4C] hover:bg-[#08483B] text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {myStatus === "assigned" ? "Turn In Work" : "View / Resubmit"}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Turn-In & Feedback Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-4 relative my-6">
            <button
              type="button"
              onClick={() => setSelectedAssignment(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-8 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200">
                  {selectedAssignment.topic || "Homework"}
                </Badge>
                <span className="text-xs text-slate-500">
                  {selectedAssignment.courseTitle || selectedAssignment.course} ·{" "}
                  {selectedAssignment.maxPoints ?? 100} pts
                </span>
              </div>
              <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                {selectedAssignment.title}
              </h2>
              {(selectedAssignment.description || selectedAssignment.meta) && (
                <p className="text-xs text-slate-600 leading-relaxed pt-1">
                  {selectedAssignment.description || selectedAssignment.meta}
                </p>
              )}
              {selectedAssignment.referenceUrl && (
                <a
                  href={selectedAssignment.referenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0A5C4C] hover:underline pt-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Reference Material</span>
                </a>
              )}
            </div>

            {(() => {
              const mySub = getMySubmission(selectedAssignment);
              if (!mySub || (mySub.status !== "reviewed" && !mySub.feedback)) return null;
              return (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <div className="font-bold">
                    Returned Grade: {mySub.score || "Reviewed"}
                  </div>
                  {mySub.feedback && <div>{mySub.feedback}</div>}
                </div>
              );
            })()}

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
                <label className="font-bold text-slate-700 block mb-1.5">
                  Private Note to Instructor
                </label>
                <textarea
                  rows={3}
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder="Add notes or questions about your submission..."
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
                    submitMutation.isPending ||
                    (!reportLink.trim() && !filePreview && !reportNotes.trim())
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitMutation.isPending ? "Turning in..." : "Turn In"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
