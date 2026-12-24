"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { TutorItem } from "@/lib/api/types";
import {
  useTutorsQuery,
  useCreateTutorMutation,
  useUpdateTutorMutation,
  useDeleteTutorMutation,
  useSubjectsQuery,
  useProgramsQuery,
} from "@/hooks/api";
import {
  TUTOR_BASE_SUBJECT_SUGGESTIONS,
  TUTOR_DEFAULTS,
  createDefaultTutorForm,
  type InstructorFormState,
} from "@/constants/admin/tutors";
import { TutorsHeader } from "./(components)/TutorsHeader";
import { TutorsSummaryStats } from "./(components)/TutorsSummaryStats";
import { TutorsTable } from "./(components)/TutorsTable";
import { TutorFormModal } from "./(components)/TutorFormModal";
import { DeleteTutorModal } from "./(components)/DeleteTutorModal";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

export default function AdminTutorsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: dbTutors, isLoading } = useTutorsQuery({ all: "true" });
  const { data: dbSubjects } = useSubjectsQuery();
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });
  const createMutation = useCreateTutorMutation();
  const updateMutation = useUpdateTutorMutation();
  const deleteMutation = useDeleteTutorMutation();

  const tutors: TutorItem[] = useMemo(() => dbTutors ?? [], [dbTutors]);

  const subjectOptions = useMemo(() => {
    const fromSubjects = (dbSubjects ?? [])
      .map((s) => s.name || s.title)
      .filter((n): n is string => Boolean(n));
    const fromTutors = tutors.flatMap((t) =>
      t.specialization && t.specialization.length > 0
        ? t.specialization
        : t.subject
          ? [t.subject]
          : [],
    );
    return Array.from(
      new Set([
        ...fromSubjects,
        ...fromTutors,
        ...TUTOR_BASE_SUBJECT_SUGGESTIONS,
      ]),
    );
  }, [dbSubjects, tutors]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formState, setFormState] = useState<InstructorFormState>(
    createDefaultTutorForm,
  );
  const [deletingTutor, setDeletingTutor] = useState<TutorItem | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const resolveTutorPrograms = useMemo(() => {
    return (tutor: TutorItem) => {
      const explicitProgIds = new Set(
        (tutor.programIds || []).map(extractId).filter(Boolean),
      );
      return (dbPrograms || []).filter((p) => {
        if (explicitProgIds.has(p._id)) return true;
        if (extractId(p.tutorId) === tutor._id) return true;
        if (
          (p.instructorIds || []).some((iid) => extractId(iid) === tutor._id)
        ) {
          return true;
        }
        return false;
      });
    };
  }, [dbPrograms]);

  const resolveTutorSubjects = useMemo(() => {
    return (tutor: TutorItem) => {
      const explicitSubjIds = new Set(
        (tutor.subjectIds || []).map(extractId).filter(Boolean),
      );
      const specsLower = (
        tutor.specialization || (tutor.subject ? [tutor.subject] : [])
      ).map((s) => s.toLowerCase());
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
    setFormState(createDefaultTutorForm());
    setIsFormOpen(true);
  };

  const openEditModal = (tutor: TutorItem) => {
    setFormError(null);
    setFormMode("edit");
    const linkedSubjs = resolveTutorSubjects(tutor);
    const linkedProgs = resolveTutorPrograms(tutor);
    const isActive =
      (tutor.status || (tutor.isActive === false ? "inactive" : "active")) ===
      "active";

    setFormState({
      id: tutor._id,
      name: tutor.name,
      email: tutor.email || "",
      password: "",
      phone: tutor.phone || "",
      title: tutor.title || tutor.role || TUTOR_DEFAULTS.fallbackRole,
      customSubjectText:
        linkedSubjs.length === 0
          ? (tutor.specialization?.length
              ? tutor.specialization.join(", ")
              : tutor.subject) || ""
          : "",
      subjectIds: linkedSubjs.map((s) => s._id),
      programIds: linkedProgs.map((p) => p._id),
      education: tutor.education || TUTOR_DEFAULTS.fallbackEducation,
      experienceYears:
        tutor.experienceYears ?? TUTOR_DEFAULTS.fallbackExperienceYears,
      rating: tutor.rating ?? TUTOR_DEFAULTS.fallbackRating,
      bio: tutor.bio || "",
      availability: tutor.availability ? [...tutor.availability] : [],
      sessionIncludes: tutor.sessionIncludes ? [...tutor.sessionIncludes] : [],
      avatar: tutor.avatar || "",
      status: isActive ? "active" : "inactive",
    });
    setIsFormOpen(true);
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      setFormError("Instructor name is required.");
      return;
    }
    if (!formState.email.trim()) {
      setFormError(
        "Email address is required to create the instructor login account.",
      );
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

    const mergedSpecs = Array.from(
      new Set([...selectedSubjectNames, ...extraSpecs]),
    );
    const finalSpecs =
      mergedSpecs.length > 0
        ? mergedSpecs
        : [TUTOR_DEFAULTS.fallbackSpecialization];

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
        formState.experienceYears === ""
          ? 0
          : Number(formState.experienceYears),
      rating: Number(formState.rating) || TUTOR_DEFAULTS.fallbackRating,
      bio: formState.bio.trim(),
      availability: formState.availability
        .map((s) => s.trim())
        .filter(Boolean),
      sessionIncludes: formState.sessionIncludes
        .map((s) => s.trim())
        .filter(Boolean),
      avatar: formState.avatar,
      status: formState.status,
      isActive: formState.status === "active",
    };

    try {
      if (formMode === "edit" && formState.id) {
        await updateMutation.mutateAsync({ id: formState.id, payload });
        showNotice(
          `Instructor "${formState.name.trim()}" & connections updated.`,
        );
      } else {
        await createMutation.mutateAsync(payload);
        showNotice(
          `Instructor account "${formState.name.trim()}" created & connected!`,
        );
      }
      setIsFormOpen(false);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Failed to save instructor account.",
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTutor) return;
    try {
      await deleteMutation.mutateAsync(deletingTutor._id);
      showNotice(`Instructor "${deletingTutor.name}" deleted.`);
      setDeletingTutor(null);
    } catch (err: unknown) {
      alert(
        "Failed to delete instructor: " +
          (err instanceof Error ? err.message : "Unknown error"),
      );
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

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <TutorsHeader onCreate={openCreateModal} />

      <TutorsSummaryStats
        tutors={tutors}
        resolveTutorPrograms={resolveTutorPrograms}
      />

      <TutorsTable
        tutors={filteredTutors}
        totalTutorsCount={tutors.length}
        isLoading={isLoading}
        subjectOptions={subjectOptions}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        subjectFilter={subjectFilter}
        onSubjectFilterChange={setSubjectFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        resolveTutorPrograms={resolveTutorPrograms}
        onEdit={openEditModal}
        onDelete={setDeletingTutor}
      />

      <TutorFormModal
        open={isFormOpen}
        formMode={formMode}
        formState={formState}
        setFormState={setFormState}
        subjects={dbSubjects ?? []}
        programs={dbPrograms ?? []}
        formError={formError}
        isSaving={isSaving}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveSubmit}
      />

      <DeleteTutorModal
        tutor={deletingTutor}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingTutor(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
