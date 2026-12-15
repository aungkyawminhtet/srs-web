"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Eye,
  X,
  Trash2,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  Calendar,
  BookOpen,
  GraduationCap,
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
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  useConsultationsQuery,
  useCreateConsultationMutation,
  useUpdateConsultationMutation,
  useDeleteConsultationMutation,
  useProgramsQuery,
} from "@/hooks/api";
import type { ConsultationItem } from "@/lib/api/types";

const GRADE_OPTIONS = [
  "Grades K–4 (Elementary)",
  "Grades 5–6 (Upper elementary)",
  "Grades 7–8 (Middle school)",
  "Grade 9 (High school)",
  "Grade 10 (High school)",
  "Grade 11 (High school)",
  "Grade 12 (High school)",
  "College Pathway",
];

function AdminConsultationsContent() {
  const searchParams = useSearchParams();
  const viewId = searchParams?.get("view") || null;

  const { data: dbConsultations, isLoading } = useConsultationsQuery();
  const { data: dbPrograms } = useProgramsQuery();
  const createMutation = useCreateConsultationMutation();
  const updateMutation = useUpdateConsultationMutation();
  const deleteMutation = useDeleteConsultationMutation();

  const consultations: ConsultationItem[] = dbConsultations ?? [];
  const programs = dbPrograms ?? [];

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingItem, setViewingItem] = useState<ConsultationItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<ConsultationItem | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const [newForm, setNewForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    grade: "Grade 9 (High school)",
    programTitle: "",
    preferredDate: new Date().toISOString().slice(0, 10),
    preferredTime: "4:00 PM",
    notes: "",
  });

  const showNotice = (msg: string) => {
    setErrorNotice(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const showError = (msg: string) => {
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(null), 4500);
  };

  // Auto-open detail modal when navigated from notification bell (?view=<id>)
  useEffect(() => {
    if (!viewId || consultations.length === 0) return;
    const match = consultations.find((c) => c._id === viewId);
    if (match) {
      setViewingItem(match);
      if (!match.isRead) {
        updateMutation.mutate({ id: match._id, payload: { isRead: true } });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewId, consultations.length]);

  const programOptions = useMemo(() => {
    const titles = programs.map((p) => p.title).filter(Boolean);
    if (titles.length === 0) {
      return [{ value: "General Consultation", label: "General Consultation" }];
    }
    return titles.map((t) => ({ value: t, label: t }));
  }, [programs]);

  const filtered = useMemo(() => {
    return consultations.filter((item) => {
      if (selectedStatus !== "all" && item.status !== selectedStatus) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.fullName.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.requestCode.toLowerCase().includes(q) ||
          item.programTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [consultations, selectedStatus, searchQuery]);

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedStatus !== "all";

  const pendingCount = consultations.filter((c) => c.status === "pending").length;
  const completeCount = consultations.filter(
    (c) => c.status === "complete"
  ).length;

  const handleOpenDetail = (item: ConsultationItem) => {
    setViewingItem(item);
    if (!item.isRead) {
      updateMutation.mutate({ id: item._id, payload: { isRead: true } });
    }
  };

  const handleToggleStatus = async (item: ConsultationItem) => {
    const nextStatus = item.status === "complete" ? "pending" : "complete";
    try {
      const updated = await updateMutation.mutateAsync({
        id: item._id,
        payload: { status: nextStatus, isRead: true },
      });
      if (viewingItem?._id === item._id) {
        setViewingItem(updated);
      }
      showNotice(
        `Request ${item.requestCode} marked as ${nextStatus}.`
      );
    } catch (err: any) {
      showError(err?.message || "Failed to update consultation status.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.fullName.trim() || !newForm.email.trim() || !newForm.phone.trim()) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        fullName: newForm.fullName.trim(),
        email: newForm.email.trim().toLowerCase(),
        phone: newForm.phone.trim(),
        grade: newForm.grade,
        programTitle:
          newForm.programTitle ||
          programOptions[0]?.value ||
          "General Consultation",
        preferredDate: newForm.preferredDate,
        preferredTime: newForm.preferredTime,
        notes: newForm.notes.trim(),
      });
      showNotice(`Consultation request added for ${newForm.fullName.trim()}.`);
      setIsAddOpen(false);
      setNewForm({
        fullName: "",
        email: "",
        phone: "",
        grade: "Grade 9 (High school)",
        programTitle: programOptions[0]?.value || "",
        preferredDate: new Date().toISOString().slice(0, 10),
        preferredTime: "4:00 PM",
        notes: "",
      });
    } catch (err: any) {
      showError(err?.message || "Failed to add consultation request.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem._id);
      if (viewingItem?._id === deletingItem._id) {
        setViewingItem(null);
      }
      showNotice(`Deleted consultation request ${deletingItem.requestCode}.`);
      setDeletingItem(null);
    } catch (err: any) {
      showError(err?.message || "Failed to delete consultation request.");
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-rose-200 border border-rose-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Consultations
        </h1>

        {/* <button
          type="button"
          onClick={() => {
            setNewForm((prev) => ({
              ...prev,
              programTitle:
                prev.programTitle || programOptions[0]?.value || "General Consultation",
            }));
            setIsAddOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Inquiry</span>
        </button> */}
      </div>

      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Requests
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {consultations.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Pending
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1 font-display">
            {pendingCount}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Complete
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {completeCount}
          </div>
        </div>
      </div>

      {/* Consultations Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search name, phone, email, program..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setSelectedStatus("all");
          }}
        >
          <FilterSelect
            label="Status"
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={[
              { value: "all", label: "All" },
              { value: "pending", label: "Pending" },
              { value: "complete", label: "Complete" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Applicant
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Contact
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Program &amp; Grade
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Schedule
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Status
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-20" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-28 mb-1" />
                      <Skeleton className="h-3 w-36" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-36" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-28" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-12 text-center text-slate-400"
                  >
                    No consultation requests found.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((item) => (
                  <TableRow
                    key={item._id}
                    className={`hover:bg-slate-50/70 transition-colors ${
                      !item.isRead ? "bg-[#EAF5F2]/35" : ""
                    }`}
                  >
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        {!item.isRead && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#0A5C4C] shrink-0"
                            title="Unread request"
                          />
                        )}
                        <div>
                          <div className="font-bold text-slate-900">
                            {item.fullName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {item.requestCode}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <div className="font-semibold text-slate-700">
                        {item.phone}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.email}
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {item.programTitle}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.grade}
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-slate-600">
                      <div className="font-semibold text-slate-700">
                        {item.preferredDate}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.preferredTime}
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          item.status === "complete"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                        }`}
                      >
                        {item.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/consultations/${item._id}`}
                          className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                          title="View Consultation Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            item.status === "complete"
                              ? "hover:bg-amber-50 text-amber-600"
                              : "hover:bg-emerald-50 text-emerald-700"
                          }`}
                          title={
                            item.status === "complete"
                              ? "Mark as Pending"
                              : "Mark as Complete"
                          }
                        >
                          {item.status === "complete" ? (
                            <Clock className="w-4 h-4" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                          title="Delete Request"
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

      {/* Full Consultation Request Detail Modal */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-5 my-8">
            <button
              type="button"
              onClick={() => setViewingItem(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 pr-8">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold text-slate-400">
                  {viewingItem.requestCode}
                </span>
                <Badge
                  variant="outline"
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                    viewingItem.status === "complete"
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-amber-100 text-amber-800 border-amber-200"
                  }`}
                >
                  {viewingItem.status}
                </Badge>
              </div>
              <h3 className="text-xl font-black text-[#0B1E2B] font-display">
                {viewingItem.fullName}
              </h3>
              <p className="text-[11px] text-slate-400">
                Submitted{" "}
                {new Date(viewingItem.createdAt).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#0A5C4C]" />
                  <span>Phone Number</span>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {viewingItem.phone}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#0A5C4C]" />
                  <span>Email Address</span>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900 break-all">
                  {viewingItem.email}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-[#0A5C4C]" />
                  <span>Program of Interest</span>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {viewingItem.programTitle}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <GraduationCap className="w-3 h-3 text-[#0A5C4C]" />
                  <span>Child&apos;s Grade</span>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {viewingItem.grade}
                </div>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#0A5C4C]" />
                  <span>Preferred Consultation Schedule</span>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
                  {viewingItem.preferredDate} · {viewingItem.preferredTime}
                  {viewingItem.timezone ? ` (${viewingItem.timezone})` : ""}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Message / Learning Goals
              </div>
              <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed whitespace-pre-wrap">
                {viewingItem.notes || "No additional notes provided."}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={updateMutation.isPending}
                onClick={() => handleToggleStatus(viewingItem)}
                className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 ${
                  viewingItem.status === "complete"
                    ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                    : "bg-[#0A5C4C] hover:bg-[#08483B] text-white"
                }`}
              >
                {viewingItem.status === "complete" ? (
                  <>
                    <Clock className="w-3.5 h-3.5" />
                    <span>Mark Pending</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Complete</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Manual Inquiry Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                Add Consultation Request
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newForm.fullName}
                  onChange={(e) =>
                    setNewForm({ ...newForm, fullName: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newForm.email}
                    onChange={(e) =>
                      setNewForm({ ...newForm, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newForm.phone}
                    onChange={(e) =>
                      setNewForm({ ...newForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Program
                  </label>
                  <FormSelect
                    value={newForm.programTitle || programOptions[0]?.value || ""}
                    onChange={(val) =>
                      setNewForm({ ...newForm, programTitle: val })
                    }
                    options={programOptions}
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Grade
                  </label>
                  <FormSelect
                    value={newForm.grade}
                    onChange={(val) => setNewForm({ ...newForm, grade: val })}
                    options={GRADE_OPTIONS.map((g) => ({ value: g, label: g }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={newForm.preferredDate}
                    onChange={(e) =>
                      setNewForm({ ...newForm, preferredDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Preferred Time
                  </label>
                  <input
                    type="text"
                    value={newForm.preferredTime}
                    onChange={(e) =>
                      setNewForm({ ...newForm, preferredTime: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={newForm.notes}
                  onChange={(e) =>
                    setNewForm({ ...newForm, notes: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {createMutation.isPending && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Delete Consultation Request
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Remove request{" "}
              <strong className="text-slate-800">
                {deletingItem.requestCode}
              </strong>{" "}
              from {deletingItem.fullName}?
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

export default function AdminConsultationsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-xs text-slate-400">
          Loading consultations...
        </div>
      }
    >
      <AdminConsultationsContent />
    </Suspense>
  );
}
