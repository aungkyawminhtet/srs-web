"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  BookMarked,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  BookOpen,
  Calculator,
  FlaskConical,
  Code2,
  Target,
  GraduationCap,
  Award,
  CheckCircle2,
  FolderOpen,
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
import { FormSelect, MultiFormSelect } from "@/components/shared/CustomSelect";
import {
  useSubjectsQuery,
  useCreateSubjectMutation,
  useUpdateSubjectMutation,
  useDeleteSubjectMutation,
  useProgramsQuery,
} from "@/hooks/api";
import { SubjectItem, SubjectPayload } from "@/lib/api/types";

const iconMap: Record<string, React.ElementType> = {
  Calculator,
  FlaskConical,
  BookOpen,
  Code2,
  Target,
  GraduationCap,
  Award,
  Sparkles: Award,
};

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

export default function AdminSubjectsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // TanStack Query Hooks
  const { data: dbSubjects, isLoading } = useSubjectsQuery();
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });
  const createMutation = useCreateSubjectMutation();
  const updateMutation = useUpdateSubjectMutation();
  const deleteMutation = useDeleteSubjectMutation();

  // Dialog states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states
  const [formName, setFormName] = useState("");
  const [formCode, setFormCode] = useState("");
  const [formCategory, setFormCategory] = useState("STEM");
  const [formDescription, setFormDescription] = useState("");
  const [formIcon, setFormIcon] = useState("BookOpen");
  const [formColor, setFormColor] = useState("#0A5C4C");
  const [formGradeLevel, setFormGradeLevel] = useState("Grades K-12");
  const [formProgramIds, setFormProgramIds] = useState<string[]>([]);
  const [formStatus, setFormStatus] = useState<"active" | "archived">("active");
  const [formError, setFormError] = useState<string | null>(null);

  const subjects: SubjectItem[] = dbSubjects ?? [];

  const getConnectedProgramsForSubject = useMemo(() => {
    return (subject: SubjectItem) => {
      const explicitIds = new Set(
        [
          ...(subject.programIds || []).map(extractId),
          extractId(subject.programId),
        ].filter(Boolean)
      );
      const subjNameLower = (subject.name || subject.title || "").toLowerCase();

      return (dbPrograms || []).filter((p) => {
        if (explicitIds.has(p._id)) return true;
        if (extractId(p.subjectId) === subject._id) return true;
        if ((p.subjectIds || []).some((sid) => extractId(sid) === subject._id)) return true;
        if (subjNameLower && (p.subject || "").toLowerCase() === subjNameLower) return true;
        return false;
      });
    };
  }, [dbPrograms]);

  const filteredSubjects = subjects.filter((subject) => {
    const subjectName = subject.name || subject.title || "";
    const matchesSearch =
      subjectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (subject.code && subject.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (subject.description &&
        subject.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      categoryFilter === "all" ||
      (subject.category && subject.category.toLowerCase() === categoryFilter.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || (subject.status && subject.status === statusFilter);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const openCreateModal = () => {
    setEditingSubject(null);
    setFormName("");
    setFormCode("");
    setFormCategory("STEM");
    setFormDescription("");
    setFormIcon("BookOpen");
    setFormColor("#0A5C4C");
    setFormGradeLevel("Grades K-12");
    setFormProgramIds([]);
    setFormStatus("active");
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (subject: SubjectItem) => {
    const linked = getConnectedProgramsForSubject(subject).map((p) => p._id);
    setEditingSubject(subject);
    setFormName(subject.name || subject.title || "");
    setFormCode(subject.code || "");
    setFormCategory(subject.category || "STEM");
    setFormDescription(subject.description || "");
    setFormIcon(subject.icon || subject.iconName || "BookOpen");
    setFormColor(subject.color || "#0A5C4C");
    setFormGradeLevel(subject.gradeLevel || "Grades K-12");
    setFormProgramIds(linked);
    setFormStatus(subject.status || "active");
    setFormError(null);
    setIsModalOpen(true);
  };

  const toggleProgramId = (programId: string) => {
    setFormProgramIds((prev) =>
      prev.includes(programId)
        ? prev.filter((id) => id !== programId)
        : [...prev, programId]
    );
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError("Subject name is required.");
      return;
    }
    if (!formCode.trim()) {
      setFormError("Subject code is required (e.g. MATH, BIO, CS).");
      return;
    }

    const payload: SubjectPayload = {
      name: formName.trim(),
      title: formName.trim(),
      code: formCode.trim().toUpperCase(),
      category: formCategory,
      description: formDescription.trim() || `Core academic pathway in ${formName.trim()}.`,
      icon: formIcon,
      iconName: formIcon,
      color: formColor,
      gradeLevel: formGradeLevel,
      programIds: formProgramIds,
      programId: formProgramIds[0] || undefined,
      status: formStatus,
    };

    try {
      if (editingSubject) {
        await updateMutation.mutateAsync({ id: editingSubject._id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || "Failed to save subject. Please try again.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert("Failed to delete subject: " + err.message);
    }
  };

  const totalCount = subjects.length;
  const activeCount = subjects.filter((s) => s.status !== "archived").length;
  const categoriesCount = new Set(subjects.map((s) => s.category || "General")).size;
  const pagination = usePagination(filteredSubjects, 50);
  const hasActiveFilters =
    Boolean(searchTerm.trim()) || categoryFilter !== "all" || statusFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            Subjects
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create academic disciplines and connect them directly with Programs and Instructors.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Overview Metric Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Total Subjects
          </span>
          <div className="text-2xl font-black text-slate-900 font-display">{totalCount}</div>
          <span className="text-xs text-slate-500 mt-1 block">Live in database</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-teal-600 uppercase tracking-wider block mb-1">
            Active Disciplines
          </span>
          <div className="text-2xl font-black text-teal-800 font-display">{activeCount}</div>
          <span className="text-xs text-teal-600/80 mt-1 block">Available for enrollment</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block mb-1">
            Curriculum Categories
          </span>
          <div className="text-2xl font-black text-amber-900 font-display">{categoriesCount}</div>
          <span className="text-xs text-slate-500 mt-1 block">STEM, Humanities &amp; Tech</span>
        </div>
      </div>

      {/* Main Subjects Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search name, code, description..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchTerm("");
            setCategoryFilter("all");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "all", label: "All Categories" },
              { value: "STEM", label: "STEM" },
              { value: "Humanities", label: "Humanities" },
              { value: "Language", label: "Language & Literature" },
              { value: "Technology", label: "Technology & Computing" },
              { value: "College Prep", label: "College Prep & Testing" },
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "archived", label: "Archived" },
            ]}
          />
        </TableToolbar>

        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow>
              <TableHead className="w-[280px]">Subject Discipline</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Connected Programs</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-6 w-16 rounded-md" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-md" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-36 rounded-md" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-16 ml-auto rounded-lg" /></TableCell>
                </TableRow>
              ))
            ) : filteredSubjects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <BookMarked className="w-8 h-8 mb-2 stroke-[1.5]" />
                    <p className="text-sm font-semibold text-slate-600">No subjects found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {searchTerm
                        ? "Try modifying your search query or filters"
                        : "Click 'Add Subject' above to create one."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((subject) => {
                const IconComp = iconMap[subject.icon || subject.iconName || ""] || BookOpen;
                const subjectName = subject.name || subject.title || "Unnamed Subject";
                const connectedProgs = getConnectedProgramsForSubject(subject);

                return (
                  <TableRow key={subject._id} className="hover:bg-slate-50/70 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3.5">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs"
                          style={{
                            backgroundColor: `${subject.color || "#0A5C4C"}15`,
                            color: subject.color || "#0A5C4C",
                          }}
                        >
                          <IconComp className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/subjects/${(subject.code || subject._id).toLowerCase()}`}
                            target="_blank"
                            className="font-bold text-slate-900 text-sm hover:text-[#0A5C4C] transition-colors truncate block"
                          >
                            {subjectName}
                          </Link>
                          <p className="text-xs text-slate-500 line-clamp-1">
                            {subject.gradeLevel || "Grades K-12"} · {subject.description}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs font-bold bg-slate-50">
                        {subject.code || "N/A"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="text-[11px] font-semibold bg-teal-50 text-teal-800 border-teal-200/60"
                      >
                        {subject.category || "General"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      {connectedProgs.length === 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>{subject.programsCount ?? 0} linked</span>
                        </span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {connectedProgs.slice(0, 2).map((p) => (
                            <Link
                              key={p._id}
                              href={`/programs/${p.slug || p._id}`}
                              target="_blank"
                              className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-semibold hover:bg-emerald-100 transition-colors"
                            >
                              {p.title}
                            </Link>
                          ))}
                          {connectedProgs.length > 2 && (
                            <span className="text-[11px] font-semibold text-slate-400">
                              +{connectedProgs.length - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          subject.status !== "archived"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        {subject.status !== "archived" ? "Active" : "Archived"}
                      </span>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/subjects/${(subject.code || subject._id).toLowerCase()}`}
                          target="_blank"
                          title="View live client page"
                          className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => openEditModal(subject)}
                          title="Edit subject & connected programs"
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(subject._id)}
                          title="Delete subject"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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

        <TablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      {/* CREATE / EDIT SUBJECT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200/80 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <BookMarked className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-display">
                    {editingSubject ? "Edit Subject & Connections" : "Create New Subject"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Define subject details and link Programs that belong to this discipline
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg leading-none p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveSubject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Subject Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. CS"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono uppercase focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Curriculum Category</label>
                  <FormSelect
                    value={formCategory}
                    onChange={setFormCategory}
                    options={[
                      { value: "STEM", label: "STEM" },
                      { value: "Humanities", label: "Humanities" },
                      { value: "Language", label: "Language & Literature" },
                      { value: "Technology", label: "Technology & Coding" },
                      { value: "College Prep", label: "College Prep & Testing" },
                      { value: "General", label: "General Education" },
                    ]}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Grade Level</label>
                  <FormSelect
                    value={formGradeLevel}
                    onChange={setFormGradeLevel}
                    options={[
                      { value: "Grades K-12", label: "Grades K-12" },
                      { value: "Elementary (K-5)", label: "Elementary (K-5)" },
                      { value: "Middle School (6-8)", label: "Middle School (6-8)" },
                      { value: "High School (9-12)", label: "High School (9-12)" },
                      { value: "College Pathway", label: "College Pathway" },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Description &amp; Overview</label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Summarize key learning objectives and topics covered..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 resize-none"
                />
              </div>

              {/* Connect Programs Dropdown (Default: None) */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Connect Programs
                </label>
                <MultiFormSelect
                  values={formProgramIds}
                  onChange={setFormProgramIds}
                  noneLabel="None"
                  options={(dbPrograms || []).map((prog) => ({
                    value: prog._id,
                    label: prog.title,
                    description: prog.gradeLevel || prog.level || "All Levels",
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Display Icon</label>
                  <FormSelect
                    value={formIcon}
                    onChange={setFormIcon}
                    options={[
                      { value: "Calculator", label: "Calculator (Math)" },
                      { value: "FlaskConical", label: "Flask / Lab (Science)" },
                      { value: "BookOpen", label: "Book (English / Reading)" },
                      { value: "Code2", label: "Code (Technology)" },
                      { value: "Target", label: "Target (Test Prep)" },
                      { value: "GraduationCap", label: "Graduation Cap (College)" },
                      { value: "Award", label: "Award (Enrichment)" },
                    ]}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Theme Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formColor}
                      onChange={(e) => setFormColor(e.target.value)}
                      className="w-10 h-10 rounded-lg border border-slate-200 p-1 cursor-pointer bg-slate-50"
                    />
                    <input
                      type="text"
                      value={formColor}
                      onChange={(e) => setFormColor(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Status</label>
                <div className="flex items-center gap-4 pt-1">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={formStatus === "active"}
                      onChange={() => setFormStatus("active")}
                      className="text-[#0A5C4C] focus:ring-[#0A5C4C]"
                    />
                    <span>Active (Visible on public site)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={formStatus === "archived"}
                      onChange={() => setFormStatus("archived")}
                      className="text-[#0A5C4C] focus:ring-[#0A5C4C]"
                    />
                    <span>Archived</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-5 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {createMutation.isPending || updateMutation.isPending
                      ? "Saving..."
                      : editingSubject
                      ? "Update Subject"
                      : "Create Subject"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 font-display">Delete Subject?</h4>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete this subject? Connected programs will remain published.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
