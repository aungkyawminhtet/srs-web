"use client";

import React, { useMemo, useState } from "react";
import {
  useSubjectsQuery,
  useCreateSubjectMutation,
  useUpdateSubjectMutation,
  useDeleteSubjectMutation,
  useProgramsQuery,
} from "@/hooks/api";
import type { SubjectItem, SubjectPayload } from "@/lib/api/types";
import {
  createDefaultSubjectForm,
  type SubjectFormState,
} from "@/constants/admin/subjects";
import { SubjectsHeader } from "./(components)/SubjectsHeader";
import { SubjectsSummaryStats } from "./(components)/SubjectsSummaryStats";
import { SubjectsTable } from "./(components)/SubjectsTable";
import { SubjectFormModal } from "./(components)/SubjectFormModal";
import { DeleteSubjectModal } from "./(components)/DeleteSubjectModal";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

export default function AdminSubjectsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: dbSubjects, isLoading } = useSubjectsQuery();
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });
  const createMutation = useCreateSubjectMutation();
  const updateMutation = useUpdateSubjectMutation();
  const deleteMutation = useDeleteSubjectMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(
    null,
  );
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [formState, setFormState] = useState<SubjectFormState>(
    createDefaultSubjectForm,
  );
  const [formError, setFormError] = useState<string | null>(null);

  const subjects: SubjectItem[] = useMemo(() => dbSubjects ?? [], [dbSubjects]);

  const getConnectedProgramsForSubject = useMemo(() => {
    return (subject: SubjectItem) => {
      const explicitIds = new Set(
        [
          ...(subject.programIds || []).map(extractId),
          extractId(subject.programId),
        ].filter(Boolean),
      );
      const subjNameLower = (subject.name || subject.title || "").toLowerCase();

      return (dbPrograms || []).filter((p) => {
        if (explicitIds.has(p._id)) return true;
        if (extractId(p.subjectId) === subject._id) return true;
        if ((p.subjectIds || []).some((sid) => extractId(sid) === subject._id))
          return true;
        if (subjNameLower && (p.subject || "").toLowerCase() === subjNameLower)
          return true;
        return false;
      });
    };
  }, [dbPrograms]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter((subject) => {
      const subjectName = subject.name || subject.title || "";
      const matchesSearch =
        subjectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (subject.code &&
          subject.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (subject.description &&
          subject.description.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCategory =
        categoryFilter === "all" ||
        (subject.category &&
          subject.category.toLowerCase() === categoryFilter.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (subject.status && subject.status === statusFilter);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [subjects, searchTerm, categoryFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingSubject(null);
    setFormState(createDefaultSubjectForm());
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (subject: SubjectItem) => {
    const linked = getConnectedProgramsForSubject(subject).map((p) => p._id);
    setEditingSubject(subject);
    setFormState({
      name: subject.name || subject.title || "",
      code: subject.code || "",
      category: subject.category || "STEM",
      description: subject.description || "",
      icon: subject.icon || subject.iconName || "BookOpen",
      color: subject.color || "#0A5C4C",
      gradeLevel: subject.gradeLevel || "Grades K-12",
      programIds: linked,
      status: subject.status || "active",
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      setFormError("Subject name is required.");
      return;
    }
    if (!formState.code.trim()) {
      setFormError("Subject code is required (e.g. MATH, BIO, CS).");
      return;
    }

    const payload: SubjectPayload = {
      name: formState.name.trim(),
      title: formState.name.trim(),
      code: formState.code.trim().toUpperCase(),
      category: formState.category,
      description:
        formState.description.trim() ||
        `Core academic pathway in ${formState.name.trim()}.`,
      icon: formState.icon,
      iconName: formState.icon,
      color: formState.color,
      gradeLevel: formState.gradeLevel,
      programIds: formState.programIds,
      programId: formState.programIds[0] || undefined,
      status: formState.status,
    };

    try {
      if (editingSubject) {
        await updateMutation.mutateAsync({ id: editingSubject._id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Failed to save subject. Please try again.",
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteConfirmId(null);
    } catch (err: unknown) {
      alert(
        "Failed to delete subject: " +
          (err instanceof Error ? err.message : "Unknown error"),
      );
    }
  };

  return (
    <div className="space-y-6">
      <SubjectsHeader onCreate={openCreateModal} />

      <SubjectsSummaryStats subjects={subjects} />

      <SubjectsTable
        subjects={filteredSubjects}
        isLoading={isLoading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        getConnectedProgramsForSubject={getConnectedProgramsForSubject}
        onEdit={openEditModal}
        onDelete={setDeleteConfirmId}
      />

      <SubjectFormModal
        open={isModalOpen}
        editingSubject={editingSubject}
        formState={formState}
        setFormState={setFormState}
        programs={dbPrograms ?? []}
        formError={formError}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveSubject}
      />

      <DeleteSubjectModal
        subjectId={deleteConfirmId}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeleteConfirmId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
