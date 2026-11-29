"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  CheckCircle2,
  X,
  Eye,
  Edit2,
  Trash2,
  Star,
  AlertTriangle,
  GraduationCap,
  Mail,
  Phone,
  ExternalLink,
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
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { TutorItem } from "@/lib/api/types";
import {
  useTutorsQuery,
  useCreateTutorMutation,
  useUpdateTutorMutation,
  useDeleteTutorMutation,
  useSubjectsQuery,
} from "@/hooks/api";

const BASE_SUBJECTS = [
  "Mathematics",
  "Science",
  "English",
  "Computer Science",
  "Test Preparation",
];

export default function AdminTutorsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live MongoDB Queries & Mutations
  const { data: dbTutors, isLoading } = useTutorsQuery({ all: "true" });
  const { data: dbSubjects } = useSubjectsQuery();
  const createMutation = useCreateTutorMutation();
  const updateMutation = useUpdateTutorMutation();
  const deleteMutation = useDeleteTutorMutation();

  const tutors: TutorItem[] = dbTutors ?? [];

  const subjectOptions = useMemo(() => {
    const fromSubjects = (dbSubjects ?? [])
      .map((s) => s.name || s.title)
      .filter((n): n is string => Boolean(n));
    const fromTutors = tutors.flatMap((t) =>
      t.specialization && t.specialization.length > 0
        ? t.specialization
        : t.subject
        ? [t.subject]
        : []
    );
    return Array.from(new Set([...fromSubjects, ...fromTutors, ...BASE_SUBJECTS]));
  }, [dbSubjects, tutors]);

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    title: "Academic Mentor",
    subject: "Mathematics",
    education: "Certified Academic Instructor",
    experienceYears: 5,
    rating: 4.9,
    bio: "",
    avatar: "",
    status: "active" as "active" | "inactive",
  });

  const [viewingTutor, setViewingTutor] = useState<TutorItem | null>(null);
  const [editingTutor, setEditingTutor] = useState<TutorItem | null>(null);
  const [deletingTutor, setDeletingTutor] = useState<TutorItem | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  // Filtered Tutors
  const filteredTutors = useMemo(() => {
    return tutors.filter((tutor) => {
      const tutorStatus =
        tutor.status || (tutor.isActive === false ? "inactive" : "active");
      if (statusFilter !== "all" && tutorStatus !== statusFilter) {
        return false;
      }

      const specs =
        tutor.specialization && tutor.specialization.length > 0
          ? tutor.specialization
          : tutor.subject
          ? [tutor.subject]
          : [];

      if (subjectFilter !== "all") {
        const target = subjectFilter.toLowerCase();
        const matchesSub =
          specs.some((s) => s.toLowerCase().includes(target)) ||
          (tutor.subject || "").toLowerCase().includes(target);
        if (!matchesSub) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          tutor.name.toLowerCase().includes(q) ||
          (tutor.email || "").toLowerCase().includes(q) ||
          (tutor.title || tutor.role || "").toLowerCase().includes(q) ||
          specs.some((s) => s.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      return true;
    });
  }, [tutors, searchQuery, subjectFilter, statusFilter]);

  // --- CREATE ---
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name.trim()) {
      setFormError("Tutor name is required.");
      return;
    }

    setFormError(null);
    const specs = createForm.subject
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await createMutation.mutateAsync({
        name: createForm.name.trim(),
        email: createForm.email.trim() || undefined,
        phone: createForm.phone.trim(),
        title: createForm.title.trim() || "Academic Mentor",
        role: createForm.title.trim() || "Academic Mentor",
        subject: specs[0] || "Mathematics",
        specialization: specs.length > 0 ? specs : ["Mathematics"],
        education: createForm.education.trim() || "Certified Academic Instructor",
        experienceYears: Number(createForm.experienceYears) || 5,
        rating: Number(createForm.rating) || 4.9,
        bio:
          createForm.bio.trim() ||
          "Dedicated mentor focused on conceptual clarity and student confidence.",
        avatar: createForm.avatar,
        status: createForm.status,
        isActive: createForm.status === "active",
      });

      showNotice(`Tutor "${createForm.name.trim()}" created.`);
      setIsCreateOpen(false);
      setCreateForm({
        name: "",
        email: "",
        phone: "",
        title: "Academic Mentor",
        subject: subjectOptions[0] || "Mathematics",
        education: "Certified Academic Instructor",
        experienceYears: 5,
        rating: 4.9,
        bio: "",
        avatar: "",
        status: "active",
      });
    } catch (err: any) {
      setFormError(err.message || "Failed to create tutor.");
    }
  };

  // --- EDIT ---
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTutor) return;

    setFormError(null);
    const rawSubject =
      editingTutor.subject ||
      (editingTutor.specialization || []).join(", ") ||
      "Mathematics";
    const specs = rawSubject
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const nextStatus = editingTutor.status || "active";

    try {
      await updateMutation.mutateAsync({
        id: editingTutor._id,
        payload: {
          name: editingTutor.name.trim(),
          email: editingTutor.email?.trim() || undefined,
          phone: editingTutor.phone?.trim() || "",
          title: editingTutor.title || editingTutor.role || "Academic Mentor",
          role: editingTutor.title || editingTutor.role || "Academic Mentor",
          subject: specs[0] || "Mathematics",
          specialization: specs,
          education: editingTutor.education || "Certified Academic Instructor",
          experienceYears: Number(editingTutor.experienceYears) || 5,
          rating: Number(editingTutor.rating) || 4.9,
          bio: editingTutor.bio || "",
          avatar: editingTutor.avatar || "",
          status: nextStatus,
          isActive: nextStatus === "active",
        },
      });

      showNotice(`Tutor "${editingTutor.name}" updated.`);
      setEditingTutor(null);
    } catch (err: any) {
      setFormError(err.message || "Failed to update tutor.");
    }
  };

  // --- DELETE ---
  const handleDeleteConfirm = async () => {
    if (!deletingTutor) return;
    try {
      await deleteMutation.mutateAsync(deletingTutor._id);
      showNotice(`Tutor "${deletingTutor.name}" deleted.`);
      setDeletingTutor(null);
    } catch (err: any) {
      alert("Failed to delete tutor: " + (err.message || "Unknown error"));
    }
  };

  const activeCount = tutors.filter(
    (t) => (t.status || (t.isActive === false ? "inactive" : "active")) === "active"
  ).length;
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || subjectFilter !== "all" || statusFilter !== "all";
  const pagination = usePagination(filteredTutors, 50);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Toast Notice */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Clean Single-Line Page Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Tutors
        </h1>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Tutor</span>
        </button>
      </div>

      {/* Concise Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Tutors
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {tutors.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Active on Website
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {activeCount}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Specializations
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {
              new Set(
                tutors.flatMap((t) =>
                  t.specialization?.length ? t.specialization : t.subject ? [t.subject] : []
                )
              ).size
            }
          </div>
        </div>
      </div>

      {/* Full-Width Tutors Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search name, email, role, subject..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setSubjectFilter("all");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Subject"
            value={subjectFilter}
            onChange={setSubjectFilter}
            options={[
              { value: "all", label: "All Subjects" },
              ...subjectOptions.map((sub) => ({ value: sub, label: sub })),
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Tutor</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Role</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Subjects</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Experience</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Status</TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={`tutor-skel-${idx}`}>
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-40" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-24 rounded-md" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Skeleton className="h-7 w-7 rounded-lg" />
                        <Skeleton className="h-7 w-7 rounded-lg" />
                        <Skeleton className="h-7 w-7 rounded-lg" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredTutors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <GraduationCap className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">
                        {tutors.length === 0 ? "No tutors created yet" : "No tutors match your filters"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {tutors.length === 0
                          ? "Click \"Add Tutor\" to create your first tutor profile."
                          : "Try adjusting your search or filter selections."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((tutor) => {
                  const initials = tutor.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  const specs =
                    tutor.specialization && tutor.specialization.length > 0
                      ? tutor.specialization
                      : tutor.subject
                      ? [tutor.subject]
                      : ["General"];
                  const isActive =
                    (tutor.status || (tutor.isActive === false ? "inactive" : "active")) ===
                    "active";

                  return (
                    <TableRow key={tutor._id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Tutor Avatar + Name + Email */}
                      <TableCell className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EAF5F2] text-[#0A5C4C] font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                            {tutor.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={tutor.avatar}
                                alt={tutor.name}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <span>{initials}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-sm truncate">
                              {tutor.name}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {tutor.email || "—"}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Role */}
                      <TableCell className="py-3.5 px-4 font-medium text-slate-700">
                        {tutor.title || tutor.role || "Academic Mentor"}
                      </TableCell>

                      {/* Subjects */}
                      <TableCell className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {specs.slice(0, 2).map((sub, i) => (
                            <Badge
                              key={i}
                              variant="outline"
                              className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border-emerald-200/70 text-[11px]"
                            >
                              {sub}
                            </Badge>
                          ))}
                          {specs.length > 2 && (
                            <span className="text-[11px] text-slate-400 font-semibold self-center">
                              +{specs.length - 2}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Experience & Rating */}
                      <TableCell className="py-3.5 px-4 text-slate-700">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {tutor.experienceYears ?? 5} yrs
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {(tutor.rating ?? 4.9).toFixed(1)}
                          </span>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3.5 px-4">
                        <Badge
                          variant="outline"
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isActive
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? "bg-emerald-600" : "bg-slate-400"
                            }`}
                          />
                          {isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>

                      {/* Actions: Detail, Edit, Delete */}
                      <TableCell className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingTutor(tutor)}
                            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormError(null);
                              setEditingTutor({
                                ...tutor,
                                subject:
                                  (tutor.specialization && tutor.specialization.length > 0
                                    ? tutor.specialization.join(", ")
                                    : tutor.subject) || "Mathematics",
                                status: isActive ? "active" : "inactive",
                              });
                            }}
                            className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                            title="Edit Tutor"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTutor(tutor)}
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                            title="Delete Tutor"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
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

      {/* --- CREATE TUTOR MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
              <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                Add Tutor
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <ImageUploadField
                label="Profile Photo"
                value={createForm.avatar}
                onChange={(url) => setCreateForm({ ...createForm, avatar: url })}
                folder="tutors"
                aspectRatio="circle"
                helperText="PNG, JPG or WEBP up to 10MB"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="e.g. Lin Chen"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    placeholder="lin.chen@funandlearn.edu"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Title / Role
                  </label>
                  <input
                    type="text"
                    value={createForm.title}
                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                    placeholder="Senior Math Mentor"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Subjects (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={createForm.subject}
                    onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })}
                    placeholder="Mathematics, Algebra I"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={createForm.experienceYears}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, experienceYears: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Bio &amp; Teaching Approach
                </label>
                <textarea
                  rows={3}
                  value={createForm.bio}
                  onChange={(e) => setCreateForm({ ...createForm, bio: e.target.value })}
                  placeholder="Short bio displayed on the public tutor directory..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Tutor</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DETAIL TUTOR MODAL --- */}
      {viewingTutor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setViewingTutor(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-[#EAF5F2] text-[#0A5C4C] font-bold text-lg flex items-center justify-center shrink-0 border-2 border-slate-100 shadow-xs">
                {viewingTutor.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={viewingTutor.avatar}
                    alt={viewingTutor.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span>
                    {viewingTutor.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-black text-[#0B1E2B] font-display truncate">
                  {viewingTutor.name}
                </h3>
                <p className="text-xs font-semibold text-[#0A5C4C]">
                  {viewingTutor.title || viewingTutor.role || "Academic Mentor"}
                </p>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span>{viewingTutor.experienceYears ?? 5} yrs exp</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {(viewingTutor.rating ?? 4.9).toFixed(1)}
                  </span>
                </div>
              </div>
            </div>

            {viewingTutor.bio && (
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100 mb-4">
                {viewingTutor.bio}
              </p>
            )}

            <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
              {viewingTutor.email && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{viewingTutor.email}</span>
                </div>
              )}
              {viewingTutor.phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{viewingTutor.phone}</span>
                </div>
              )}
              <div className="pt-1 flex flex-wrap gap-1.5">
                {(viewingTutor.specialization?.length
                  ? viewingTutor.specialization
                  : viewingTutor.subject
                  ? [viewingTutor.subject]
                  : []
                ).map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 font-semibold text-[11px]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              <Link
                href={`/tutors/${viewingTutor._id}`}
                target="_blank"
                className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
              >
                <span>View client profile</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setViewingTutor(null)}
                className="px-5 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT TUTOR MODAL --- */}
      {editingTutor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
              <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                Edit Tutor
              </h2>
              <button
                type="button"
                onClick={() => setEditingTutor(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <ImageUploadField
                label="Profile Photo"
                value={editingTutor.avatar || ""}
                onChange={(url) => setEditingTutor({ ...editingTutor, avatar: url })}
                folder="tutors"
                aspectRatio="circle"
                helperText="PNG, JPG or WEBP up to 10MB"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTutor.name}
                    onChange={(e) => setEditingTutor({ ...editingTutor, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editingTutor.email || ""}
                    onChange={(e) => setEditingTutor({ ...editingTutor, email: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Title / Role
                  </label>
                  <input
                    type="text"
                    value={editingTutor.title || editingTutor.role || ""}
                    onChange={(e) =>
                      setEditingTutor({
                        ...editingTutor,
                        title: e.target.value,
                        role: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Subjects (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingTutor.subject || ""}
                    onChange={(e) =>
                      setEditingTutor({ ...editingTutor, subject: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={editingTutor.phone || ""}
                    onChange={(e) => setEditingTutor({ ...editingTutor, phone: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Status
                  </label>
                  <FormSelect
                    value={editingTutor.status || "active"}
                    onChange={(val) =>
                      setEditingTutor({
                        ...editingTutor,
                        status: val as "active" | "inactive",
                      })
                    }
                    options={[
                      { value: "active", label: "Active (Visible on Website)" },
                      { value: "inactive", label: "Inactive (Hidden)" },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Bio &amp; Teaching Approach
                </label>
                <textarea
                  rows={3}
                  value={editingTutor.bio || ""}
                  onChange={(e) => setEditingTutor({ ...editingTutor, bio: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTutor(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE TUTOR MODAL --- */}
      {deletingTutor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Tutor</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800">{deletingTutor.name}</strong>? This removes their profile from the database and public website.
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingTutor(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-60"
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
