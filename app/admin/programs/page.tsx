"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  ExternalLink,
  CheckCircle2,
  X,
  Edit2,
  Trash2,
  Eye,
  AlertTriangle,
  Loader2,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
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
import {
  useProgramsQuery,
  useCreateProgramMutation,
  useUpdateProgramMutation,
  useDeleteProgramMutation,
  useSubjectsQuery,
} from "@/hooks/api";

export interface AdminProgramItem {
  id: string;
  slug?: string;
  name: string;
  subject: string;
  grades: string;
  format: string;
  enrolled: number;
  state: "Published" | "Draft" | "Archived";
  price: string;
  promise: string;
  delivery: string;
  thumbnail?: string;
}

const BASE_SUBJECT_OPTIONS = [
  "Mathematics",
  "Science",
  "English",
  "Technology",
  "Test preparation",
  "Social Studies",
];

const GRADE_OPTIONS = ["K-3", "4-6", "7-9", "10-12", "Grades K-5", "Grades 6-8", "Grades 9-12", "All Levels"];
const FORMAT_OPTIONS = ["One-to-one", "Small group · 3–5", "Both formats"];

const parsePriceNumber = (priceText: string): number => {
  const num = parseFloat(priceText.replace(/[^0-9.]/g, ""));
  return Number.isNaN(num) ? 240 : num;
};

export default function AdminProgramsPage() {
  const [selectedTab, setSelectedTab] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live database queries & mutations
  const { data: dbPrograms, isLoading: isProgramsLoading } = useProgramsQuery({ all: "true" });
  const { data: dbSubjects } = useSubjectsQuery();
  const createMutation = useCreateProgramMutation();
  const updateMutation = useUpdateProgramMutation();
  const deleteMutation = useDeleteProgramMutation();

  const subjectOptions = useMemo(() => {
    const dynamicNames = (dbSubjects || [])
      .map((s) => s.name || s.title)
      .filter((n): n is string => Boolean(n));
    return Array.from(new Set([...dynamicNames, ...BASE_SUBJECT_OPTIONS]));
  }, [dbSubjects]);

  const programs: AdminProgramItem[] = useMemo(() => {
    if (!dbPrograms) return [];
    return dbPrograms.map((p) => {
      const formatVal = p.format || "One-to-one";
      const durationVal = p.duration || "60 min";
      const lessonsVal = p.lessonsCount || 8;
      const statusVal =
        p.status === "draft"
          ? "Draft"
          : p.status === "archived" || p.isActive === false
          ? "Archived"
          : "Published";
      const priceVal =
        p.priceText ||
        (p.tuitionFee
          ? `$${p.tuitionFee}/month`
          : p.price
          ? `$${p.price}/month`
          : "$240/month");

      return {
        id: p._id,
        slug: p.slug,
        name: p.title,
        subject: p.subject || p.curriculum || "General",
        grades: p.gradeLevel || p.level || "All Levels",
        format: formatVal,
        enrolled: 0,
        state: statusVal,
        price: priceVal,
        promise: p.description || "",
        delivery: `${formatVal} · ${durationVal} · ${lessonsVal} lessons / month`,
        thumbnail: p.thumbnail,
      };
    });
  }, [dbPrograms]);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    subject: "Mathematics",
    grades: "7-9",
    format: "One-to-one",
    price: "$240/month",
    promise: "",
    state: "Published" as "Published" | "Draft",
    thumbnail: "",
  });

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<AdminProgramItem | null>(null);

  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewingProgram, setViewingProgram] = useState<AdminProgramItem | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingProgram, setDeletingProgram] = useState<AdminProgramItem | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  // --- CRUD: CREATE ---
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name.trim()) {
      setFormError("Program title is required.");
      return;
    }

    setFormError(null);
    const numericFee = parsePriceNumber(createForm.price);

    try {
      await createMutation.mutateAsync({
        title: createForm.name.trim(),
        subject: createForm.subject,
        curriculum: createForm.subject,
        category: createForm.subject,
        gradeLevel: createForm.grades,
        level: createForm.grades,
        format: createForm.format,
        description:
          createForm.promise.trim() ||
          `Personalized ${createForm.subject} pathway tailored to student pace and curriculum.`,
        tuitionFee: numericFee,
        price: numericFee,
        priceText: createForm.price.trim() || `$${numericFee}/month`,
        thumbnail: createForm.thumbnail,
        status: createForm.state === "Published" ? "active" : "draft",
        isActive: createForm.state === "Published",
      });

      showNotice(`Program "${createForm.name}" saved to database!`);
      setIsCreateOpen(false);
      setCreateForm({
        name: "",
        subject: subjectOptions[0] || "Mathematics",
        grades: "7-9",
        format: "One-to-one",
        price: "$240/month",
        promise: "",
        state: "Published",
        thumbnail: "",
      });
    } catch (err: any) {
      setFormError(err.message || "Failed to create program. Please try again.");
    }
  };

  // --- CRUD: UPDATE ---
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProgram) return;

    setFormError(null);
    const numericFee = parsePriceNumber(editingProgram.price);

    try {
      await updateMutation.mutateAsync({
        id: editingProgram.id,
        payload: {
          title: editingProgram.name.trim(),
          subject: editingProgram.subject,
          curriculum: editingProgram.subject,
          category: editingProgram.subject,
          gradeLevel: editingProgram.grades,
          level: editingProgram.grades,
          format: editingProgram.format,
          description: editingProgram.promise.trim(),
          tuitionFee: numericFee,
          price: numericFee,
          priceText: editingProgram.price.trim() || `$${numericFee}/month`,
          thumbnail: editingProgram.thumbnail,
          status:
            editingProgram.state === "Published"
              ? "active"
              : editingProgram.state === "Draft"
              ? "draft"
              : "archived",
          isActive: editingProgram.state === "Published",
        },
      });

      showNotice(`Program "${editingProgram.name}" updated in database!`);
      setIsEditOpen(false);
      setEditingProgram(null);
    } catch (err: any) {
      setFormError(err.message || "Failed to update program. Please try again.");
    }
  };

  // --- CRUD: DELETE ---
  const handleDeleteConfirm = async () => {
    if (!deletingProgram) return;

    try {
      await deleteMutation.mutateAsync(deletingProgram.id);
      showNotice(`Program "${deletingProgram.name}" deleted from database.`);
      setIsDeleteOpen(false);
      setDeletingProgram(null);
    } catch (err: any) {
      alert("Failed to delete program: " + (err.message || "Unknown error"));
    }
  };

  const filteredPrograms = programs.filter((p) => {
    if (selectedTab === "published" && p.state !== "Published") return false;
    if (selectedTab === "drafts" && p.state !== "Draft") return false;
    if (subjectFilter !== "all" && p.subject.toLowerCase() !== subjectFilter.toLowerCase()) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        p.grades.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pagination = usePagination(filteredPrograms, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedTab !== "all" || subjectFilter !== "all";
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 font-sans">
      {/* Toast Notice */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Programs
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
          <span>Add Program</span>
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Total Programs
          </span>
          <div className="text-2xl font-black text-[#0B1E2B] font-display">
            {programs.length}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Published
          </span>
          <div className="text-2xl font-black text-[#0A5C4C] font-display">
            {programs.filter((p) => p.state === "Published").length}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Subjects Covered
          </span>
          <div className="text-2xl font-black text-[#0B1E2B] font-display">
            {new Set(programs.map((p) => p.subject)).size}
          </div>
        </div>
      </div>

      {/* Programs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search title, subject, grades..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setSelectedTab("all");
            setSubjectFilter("all");
          }}
        >
          <FilterSelect
            label="Subject"
            value={subjectFilter}
            onChange={setSubjectFilter}
            options={[
              { value: "all", label: "All Subjects" },
              ...subjectOptions.map((s) => ({ value: s, label: s })),
            ]}
          />
          <FilterSelect
            label="Status"
            value={selectedTab}
            onChange={setSelectedTab}
            options={[
              { value: "all", label: "All" },
              { value: "published", label: "Published" },
              { value: "drafts", label: "Draft" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Program &amp; Visual</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Subject</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Grades</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Format</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Pricing</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Status</TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 text-xs">
              {isProgramsLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={`prog-skeleton-${idx}`}>
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-14 h-10 rounded-xl shrink-0" />
                        <div className="space-y-1.5 min-w-0">
                          <Skeleton className="h-4 w-44" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-6 w-20 rounded-md" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-12" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Skeleton className="h-7 w-7 rounded-lg" />
                        <Skeleton className="h-7 w-7 rounded-lg" />
                        <Skeleton className="h-7 w-7 rounded-lg" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredPrograms.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <BookOpen className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">No programs found</p>
                      <p className="text-xs text-slate-400">
                        Click &quot;Create New Program&quot; above to add your first program pathway to the database.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((program) => (
                  <TableRow key={program.id} className="hover:bg-slate-50/60 transition-colors">
                    {/* Program Cover & Name */}
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                          {program.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={program.thumbnail}
                              alt={program.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 bg-emerald-50 text-[10px] font-bold">
                              SRS
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <div className="font-bold text-slate-900 text-sm truncate">
                            {program.name}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            {program.delivery}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Subject */}
                    <TableCell className="py-3.5 px-4">
                      <Badge variant="outline" className="font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60 text-[11px]">
                        {program.subject}
                      </Badge>
                    </TableCell>

                    {/* Grades */}
                    <TableCell className="py-3.5 px-4 font-semibold text-slate-700">
                      {program.grades}
                    </TableCell>

                    {/* Format */}
                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {program.format}
                    </TableCell>

                    {/* Price */}
                    <TableCell className="py-3.5 px-4 font-bold text-slate-900">
                      {program.price}
                    </TableCell>

                    {/* State */}
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          program.state === "Published"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            program.state === "Published" ? "bg-emerald-600" : "bg-amber-600"
                          }`}
                        />
                        {program.state}
                      </Badge>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingProgram(program);
                            setIsViewOpen(true);
                          }}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFormError(null);
                            setEditingProgram(program);
                            setIsEditOpen(true);
                          }}
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                          title="Edit Program"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeletingProgram(program);
                            setIsDeleteOpen(true);
                          }}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                          title="Delete Program"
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

      {/* --- CREATE PROGRAM MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
                Curriculum Builder
              </span>
              <h2 className="text-xl font-black text-[#0B1E2B] font-display mt-0.5">
                Create New Program Pathway
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Upload course cover visual, define outcomes, and publish directly to the client-side Programs page.
              </p>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <ImageUploadField
                label="Course Cover Visual / Thumbnail"
                value={createForm.thumbnail}
                onChange={(url) => setCreateForm({ ...createForm, thumbnail: url })}
                folder="programs"
                aspectRatio="banner"
                helperText="Upload 16:9 banner or cover photo. Stored in /uploads/programs."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Program Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="e.g. AP Biology Mastery & Lab Skills"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Subject Field
                  </label>
                  <FormSelect
                    value={createForm.subject}
                    onChange={(val) => setCreateForm({ ...createForm, subject: val })}
                    options={subjectOptions.map((s) => ({ value: s, label: s }))}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Grade Range
                  </label>
                  <FormSelect
                    value={createForm.grades}
                    onChange={(val) => setCreateForm({ ...createForm, grades: val })}
                    options={GRADE_OPTIONS.map((g) => ({ value: g, label: g }))}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Delivery Format
                  </label>
                  <FormSelect
                    value={createForm.format}
                    onChange={(val) => setCreateForm({ ...createForm, format: val })}
                    options={FORMAT_OPTIONS.map((f) => ({ value: f, label: f }))}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Tuition Fee
                  </label>
                  <input
                    type="text"
                    value={createForm.price}
                    onChange={(e) => setCreateForm({ ...createForm, price: e.target.value })}
                    placeholder="$240/month"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Core Educational Promise / Description
                </label>
                <textarea
                  rows={3}
                  value={createForm.promise}
                  onChange={(e) => setCreateForm({ ...createForm, promise: e.target.value })}
                  placeholder="Describe student learning outcomes and how mentors conduct 1-on-1 or group workshops..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Publication Status
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="state"
                      value="Published"
                      checked={createForm.state === "Published"}
                      onChange={() => setCreateForm({ ...createForm, state: "Published" })}
                      className="accent-[#0A5C4C]"
                    />
                    Published (Active in Catalog)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="state"
                      value="Draft"
                      checked={createForm.state === "Draft"}
                      onChange={() => setCreateForm({ ...createForm, state: "Draft" })}
                      className="accent-[#0A5C4C]"
                    />
                    Draft (Internal review)
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create Program</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT PROGRAM MODAL --- */}
      {isEditOpen && editingProgram && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
                Update Course Pathway
              </span>
              <h2 className="text-xl font-black text-[#0B1E2B] font-display mt-0.5">
                Edit {editingProgram.name}
              </h2>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <ImageUploadField
                label="Course Cover Visual / Thumbnail"
                value={editingProgram.thumbnail || ""}
                onChange={(url) => setEditingProgram({ ...editingProgram, thumbnail: url })}
                folder="programs"
                aspectRatio="banner"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Program Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProgram.name}
                    onChange={(e) => setEditingProgram({ ...editingProgram, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Subject Field
                  </label>
                  <FormSelect
                    value={editingProgram.subject}
                    onChange={(val) => setEditingProgram({ ...editingProgram, subject: val })}
                    options={Array.from(new Set([editingProgram.subject, ...subjectOptions])).map(
                      (s) => ({ value: s, label: s })
                    )}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Grade Range
                  </label>
                  <FormSelect
                    value={editingProgram.grades}
                    onChange={(val) => setEditingProgram({ ...editingProgram, grades: val })}
                    options={Array.from(new Set([editingProgram.grades, ...GRADE_OPTIONS])).map(
                      (g) => ({ value: g, label: g })
                    )}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Delivery Format
                  </label>
                  <FormSelect
                    value={editingProgram.format}
                    onChange={(val) => setEditingProgram({ ...editingProgram, format: val })}
                    options={Array.from(new Set([editingProgram.format, ...FORMAT_OPTIONS])).map(
                      (f) => ({ value: f, label: f })
                    )}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Tuition Fee
                  </label>
                  <input
                    type="text"
                    value={editingProgram.price}
                    onChange={(e) => setEditingProgram({ ...editingProgram, price: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Learning Promise &amp; Outcomes
                </label>
                <textarea
                  rows={3}
                  value={editingProgram.promise}
                  onChange={(e) => setEditingProgram({ ...editingProgram, promise: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Publication State
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="edit-state"
                      value="Published"
                      checked={editingProgram.state === "Published"}
                      onChange={() => setEditingProgram({ ...editingProgram, state: "Published" })}
                      className="accent-[#0A5C4C]"
                    />
                    Published
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="edit-state"
                      value="Draft"
                      checked={editingProgram.state === "Draft"}
                      onChange={() => setEditingProgram({ ...editingProgram, state: "Draft" })}
                      className="accent-[#0A5C4C]"
                    />
                    Draft
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Program</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- VIEW DETAILS MODAL --- */}
      {isViewOpen && viewingProgram && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsViewOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {viewingProgram.thumbnail && (
              <div className="w-full h-40 rounded-2xl overflow-hidden mb-4 border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={viewingProgram.thumbnail}
                  alt={viewingProgram.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex items-center gap-2 mb-2">
              <span className="font-semibold text-xs text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                {viewingProgram.subject}
              </span>
              <span className="font-semibold text-xs text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded">
                {viewingProgram.grades}
              </span>
            </div>

            <h3 className="text-lg font-black text-[#0B1E2B] font-display">
              {viewingProgram.name}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {viewingProgram.promise}
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span className="font-semibold text-slate-500">Delivery:</span>
                <span>{viewingProgram.delivery}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="font-semibold text-slate-500">Tuition:</span>
                <span className="font-bold text-slate-900">{viewingProgram.price}</span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex justify-between items-center">
              <Link
                href={`/programs/${viewingProgram.slug || viewingProgram.id}`}
                target="_blank"
                className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
              >
                <span>Open client page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setIsViewOpen(false)}
                className="px-5 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {isDeleteOpen && deletingProgram && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Program</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete <strong className="text-slate-800">{deletingProgram.name}</strong>? This will permanently remove the course pathway from MongoDB and the public catalog.
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setIsDeleteOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete Program"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
