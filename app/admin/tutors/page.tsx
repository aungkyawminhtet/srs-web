"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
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
  KeyRound,
  BookOpen,
  BookMarked,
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
import { FormSelect, MultiFormSelect } from "@/components/shared/CustomSelect";
import type { TutorItem } from "@/lib/api/types";
import {
  useTutorsQuery,
  useCreateTutorMutation,
  useUpdateTutorMutation,
  useDeleteTutorMutation,
  useSubjectsQuery,
  useProgramsQuery,
} from "@/hooks/api";

const BASE_SUBJECTS = [
  "Mathematics",
  "Science",
  "English",
  "Computer Science",
  "Test Preparation",
];

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

interface InstructorFormState {
  id?: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  title: string;
  customSubjectText: string;
  subjectIds: string[];
  programIds: string[];
  education: string;
  experienceYears: number | "";
  rating: number;
  bio: string;
  availability: string[];
  sessionIncludes: string[];
  avatar: string;
  status: "active" | "inactive";
}

export default function AdminTutorsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live MongoDB Queries & Mutations
  const { data: dbTutors, isLoading } = useTutorsQuery({ all: "true" });
  const { data: dbSubjects } = useSubjectsQuery();
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });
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

  const makeBlankForm = (): InstructorFormState => ({
    name: "",
    email: "",
    password: "",
    phone: "",
    title: "",
    customSubjectText: "",
    subjectIds: [],
    programIds: [],
    education: "",
    experienceYears: "",
    rating: 4.9,
    bio: "",
    availability: [],
    sessionIncludes: [],
    avatar: "",
    status: "active",
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formState, setFormState] = useState<InstructorFormState>(makeBlankForm);

  const [viewingTutor, setViewingTutor] = useState<TutorItem | null>(null);
  const [deletingTutor, setDeletingTutor] = useState<TutorItem | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const resolveTutorPrograms = useMemo(() => {
    return (tutor: TutorItem) => {
      const explicitProgIds = new Set(
        (tutor.programIds || []).map(extractId).filter(Boolean)
      );
      return (dbPrograms || []).filter((p) => {
        if (explicitProgIds.has(p._id)) return true;
        if (extractId(p.tutorId) === tutor._id) return true;
        if ((p.instructorIds || []).some((iid) => extractId(iid) === tutor._id)) return true;
        return false;
      });
    };
  }, [dbPrograms]);

  const resolveTutorSubjects = useMemo(() => {
    return (tutor: TutorItem) => {
      const explicitSubjIds = new Set(
        (tutor.subjectIds || []).map(extractId).filter(Boolean)
      );
      const specsLower = (tutor.specialization || (tutor.subject ? [tutor.subject] : [])).map(
        (s) => s.toLowerCase()
      );
      return (dbSubjects || []).filter((s) => {
        if (explicitSubjIds.has(s._id)) return true;
        const sName = (s.name || s.title || "").toLowerCase();
        return Boolean(sName && specsLower.includes(sName));
      });
    };
  }, [dbSubjects]);

  const openCreateModal = () => {
    setFormError(null);
    setFormMode("create");
    setFormState(makeBlankForm());
    setIsFormOpen(true);
  };

  const openEditModal = (tutor: TutorItem) => {
    setFormError(null);
    setFormMode("edit");
    const linkedSubjs = resolveTutorSubjects(tutor);
    const linkedProgs = resolveTutorPrograms(tutor);
    const isActive =
      (tutor.status || (tutor.isActive === false ? "inactive" : "active")) === "active";

    setFormState({
      id: tutor._id,
      name: tutor.name,
      email: tutor.email || "",
      password: "",
      phone: tutor.phone || "",
      title: tutor.title || tutor.role || "Academic Instructor & Mentor",
      customSubjectText:
        linkedSubjs.length === 0
          ? (tutor.specialization?.length
              ? tutor.specialization.join(", ")
              : tutor.subject) || ""
          : "",
      subjectIds: linkedSubjs.map((s) => s._id),
      programIds: linkedProgs.map((p) => p._id),
      education: tutor.education || "Certified Academic Instructor",
      experienceYears: tutor.experienceYears ?? 5,
      rating: tutor.rating ?? 4.9,
      bio: tutor.bio || "",
      availability: tutor.availability ? [...tutor.availability] : [],
      sessionIncludes: tutor.sessionIncludes ? [...tutor.sessionIncludes] : [],
      avatar: tutor.avatar || "",
      status: isActive ? "active" : "inactive",
    });
    setIsFormOpen(true);
  };

  const toggleSubjectId = (subjId: string) => {
    setFormState((prev) => {
      const exists = prev.subjectIds.includes(subjId);
      const nextSubjIds = exists
        ? prev.subjectIds.filter((id) => id !== subjId)
        : [...prev.subjectIds, subjId];
      return { ...prev, subjectIds: nextSubjIds };
    });
  };

  const toggleProgramId = (progId: string) => {
    setFormState((prev) => {
      const exists = prev.programIds.includes(progId);
      const nextProgIds = exists
        ? prev.programIds.filter((id) => id !== progId)
        : [...prev.programIds, progId];

      // Auto-select the program's connected Subject when checking a Program!
      let nextSubjIds = prev.subjectIds;
      if (!exists) {
        const prog = (dbPrograms || []).find((p) => p._id === progId);
        const progSubjId = extractId(prog?.subjectId);
        const matchedSubj =
          (dbSubjects || []).find((s) => s._id === progSubjId) ||
          (dbSubjects || []).find(
            (s) =>
              prog?.subject &&
              (s.name || s.title || "").toLowerCase() === prog.subject.toLowerCase()
          );
        if (matchedSubj && !nextSubjIds.includes(matchedSubj._id)) {
          nextSubjIds = [...nextSubjIds, matchedSubj._id];
        }
      }

      return {
        ...prev,
        programIds: nextProgIds,
        subjectIds: nextSubjIds,
      };
    });
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      setFormError("Instructor name is required.");
      return;
    }
    if (!formState.email.trim()) {
      setFormError("Email address is required to create the instructor login account.");
      return;
    }

    setFormError(null);

    const selectedSubjectNames = (dbSubjects || [])
      .filter((s) => formState.subjectIds.includes(s._id))
      .map((s) => s.name || s.title || "")
      .filter(Boolean);

    const extraSpecs = formState.customSubjectText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const mergedSpecs = Array.from(new Set([...selectedSubjectNames, ...extraSpecs]));
    const finalSpecs = mergedSpecs.length > 0 ? mergedSpecs : ["Academic Mentoring"];

    const payload = {
      name: formState.name.trim(),
      email: formState.email.trim().toLowerCase(),
      password: formState.password.trim() || undefined,
      phone: formState.phone.trim(),
      title: formState.title.trim(),
      role: formState.title.trim(),
      subject: finalSpecs[0],
      specialization: finalSpecs,
      subjectIds: formState.subjectIds,
      programIds: formState.programIds,
      education: formState.education.trim(),
      experienceYears:
        formState.experienceYears === "" ? 0 : Number(formState.experienceYears),
      rating: Number(formState.rating) || 4.9,
      bio: formState.bio.trim(),
      availability: formState.availability.map((s) => s.trim()).filter(Boolean),
      sessionIncludes: formState.sessionIncludes.map((s) => s.trim()).filter(Boolean),
      avatar: formState.avatar,
      status: formState.status,
      isActive: formState.status === "active",
    };

    try {
      if (formMode === "edit" && formState.id) {
        await updateMutation.mutateAsync({ id: formState.id, payload });
        showNotice(`Instructor "${formState.name.trim()}" & connections updated.`);
      } else {
        await createMutation.mutateAsync(payload);
        showNotice(`Instructor account "${formState.name.trim()}" created & connected!`);
      }
      setIsFormOpen(false);
    } catch (err: any) {
      setFormError(err.message || "Failed to save instructor account.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTutor) return;
    try {
      await deleteMutation.mutateAsync(deletingTutor._id);
      showNotice(`Instructor "${deletingTutor.name}" deleted.`);
      setDeletingTutor(null);
    } catch (err: any) {
      alert("Failed to delete instructor: " + (err.message || "Unknown error"));
    }
  };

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

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            Instructors &amp; Tutors
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create instructor login accounts and connect them to Programs &amp; Subjects.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Instructor</span>
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Instructors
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
            Connected Programs
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {
              new Set(
                tutors.flatMap((t) => resolveTutorPrograms(t).map((p) => p._id))
              ).size
            }
          </div>
        </div>
      </div>

      {/* Table */}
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
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Instructor Account</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Connected Subjects</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Connected Programs</TableHead>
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
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-24 rounded-md" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-28 rounded-md" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell className="py-3.5 px-4 text-right"><Skeleton className="h-7 w-20 ml-auto rounded-lg" /></TableCell>
                  </TableRow>
                ))
              ) : filteredTutors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                      <GraduationCap className="w-8 h-8 text-slate-300" />
                      <p className="text-sm font-bold text-slate-700">
                        {tutors.length === 0
                          ? "No instructors created yet"
                          : "No instructors match your filters"}
                      </p>
                      <p className="text-xs text-slate-400">
                        Click &quot;Create Instructor&quot; to add an instructor account and connect Programs &amp; Subjects.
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
                  const linkedProgs = resolveTutorPrograms(tutor);
                  const isActive =
                    (tutor.status || (tutor.isActive === false ? "inactive" : "active")) ===
                    "active";

                  return (
                    <TableRow key={tutor._id} className="hover:bg-slate-50/60 transition-colors">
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
                              {tutor.email || tutor.title || "—"}
                            </div>
                          </div>
                        </div>
                      </TableCell>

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

                      <TableCell className="py-3.5 px-4">
                        {linkedProgs.length === 0 ? (
                          <span className="text-[11px] text-slate-400 italic">
                            Not connected
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {linkedProgs.slice(0, 2).map((prog) => (
                              <Link
                                key={prog._id}
                                href={`/programs/${prog.slug || prog._id}`}
                                target="_blank"
                                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#0A5C4C] border border-slate-200 text-[11px] font-semibold transition-colors"
                              >
                                {prog.title}
                              </Link>
                            ))}
                            {linkedProgs.length > 2 && (
                              <span className="text-[11px] text-slate-400 font-semibold self-center">
                                +{linkedProgs.length - 2}
                              </span>
                            )}
                          </div>
                        )}
                      </TableCell>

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
                            onClick={() => openEditModal(tutor)}
                            className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                            title="Edit Instructor & Connections"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTutor(tutor)}
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                            title="Delete Instructor"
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

      {/* --- CREATE / EDIT INSTRUCTOR MODAL --- */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
              <div>
                <h2 className="text-xl font-black text-[#0B1E2B] font-display">
                  {formMode === "edit" ? "Edit Instructor & Connections" : "Create Instructor Account"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Provisions an Instructor login account and displays their mentor profile on connected Program &amp; Subject detail pages.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveSubmit} autoComplete="off" className="space-y-5 text-xs">
              <ImageUploadField
                label="Profile Photo"
                value={formState.avatar}
                onChange={(url) => setFormState({ ...formState, avatar: url })}
                folder="tutors"
                aspectRatio="circle"
                helperText="PNG, JPG or WEBP up to 10MB"
              />

              {/* Account & Profile Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Enter full name"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Login Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="off"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="Enter login email"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 flex items-center gap-1 mb-1">
                    <KeyRound className="w-3.5 h-3.5 text-[#0A5C4C]" />
                    <span>
                      {formMode === "edit" ? "Reset Password (optional)" : "Account Password"}
                    </span>
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={formState.password}
                    onChange={(e) => setFormState({ ...formState, password: e.target.value })}
                    placeholder={
                      formMode === "edit"
                        ? "Enter new password"
                        : "Enter password"
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Title / Role
                  </label>
                  <input
                    type="text"
                    value={formState.title}
                    onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                    placeholder="Enter title / role"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="Enter phone number"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Exp (Years)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={formState.experienceYears}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          experienceYears: e.target.value ? Number(e.target.value) : "",
                        })
                      }
                      placeholder="Enter years"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Status
                    </label>
                    <FormSelect
                      value={formState.status}
                      onChange={(val) =>
                        setFormState({
                          ...formState,
                          status: val as "active" | "inactive",
                        })
                      }
                      options={[
                        { value: "active", label: "Active" },
                        { value: "inactive", label: "Inactive" },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* Connect Subjects & Programs via Dropdowns (Default: None) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                    <BookMarked className="w-3.5 h-3.5 text-[#0A5C4C]" />
                    <span>Connect Subjects</span>
                  </label>
                  <MultiFormSelect
                    values={formState.subjectIds}
                    onChange={(nextIds) =>
                      setFormState({ ...formState, subjectIds: nextIds })
                    }
                    noneLabel="None"
                    options={(dbSubjects || []).map((subj) => ({
                      value: subj._id,
                      label: subj.name || subj.title || subj.code,
                      description: subj.code,
                    }))}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#0A5C4C]" />
                    <span>Connect Programs</span>
                  </label>
                  <MultiFormSelect
                    values={formState.programIds}
                    onChange={(nextProgIds) =>
                      setFormState({
                        ...formState,
                        programIds: nextProgIds,
                      })
                    }
                    noneLabel="None"
                    options={(dbPrograms || []).map((prog) => ({
                      value: prog._id,
                      label: prog.title,
                      description: `${prog.subject || "General"} · ${
                        prog.gradeLevel || prog.level || "All Levels"
                      }`,
                    }))}
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Short Bio
                </label>
                <textarea
                  rows={2}
                  value={formState.bio}
                  onChange={(e) => setFormState({ ...formState, bio: e.target.value })}
                  placeholder="Enter short bio"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              {/* Typical Availability Editor */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">
                    Typical Availability (Weekly Schedule)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState({
                        ...formState,
                        availability: [...formState.availability, ""],
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:text-sky-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Slot</span>
                  </button>
                </div>
                {formState.availability.length === 0 ? (
                  <p className="text-[11px] text-slate-400">
                    No custom slots added. Click &quot;Add Slot&quot; to set weekly availability shown on the tutor detail page.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {formState.availability.map((slot, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={slot}
                          onChange={(e) => {
                            const next = [...formState.availability];
                            next[idx] = e.target.value;
                            setFormState({ ...formState, availability: next });
                          }}
                          placeholder="Enter availability slot"
                          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormState({
                              ...formState,
                              availability: formState.availability.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Remove slot"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {formMode === "edit" ? "Save Changes" : "Create Instructor"}
                  </span>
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

            <div className="space-y-3 text-xs border-t border-slate-100 pt-3">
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

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Connected Subjects
                </div>
                <div className="flex flex-wrap gap-1.5">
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

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Connected Programs
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {resolveTutorPrograms(viewingTutor).length === 0 ? (
                    <span className="text-slate-400 italic text-xs">No programs connected</span>
                  ) : (
                    resolveTutorPrograms(viewingTutor).map((p) => (
                      <Link
                        key={p._id}
                        href={`/programs/${p.slug || p._id}`}
                        target="_blank"
                        className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 hover:text-[#0A5C4C] border border-slate-200 font-semibold text-[11px]"
                      >
                        {p.title}
                      </Link>
                    ))
                  )}
                </div>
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

      {/* --- DELETE TUTOR MODAL --- */}
      {deletingTutor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Instructor</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800">{deletingTutor.name}</strong>? This removes their instructor account and unlinks them from connected programs and subjects.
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
