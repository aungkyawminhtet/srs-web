"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useSubjectDetailQuery,
  useProgramsQuery,
  useTutorsQuery,
  useUpdateSubjectMutation,
} from "@/hooks/api";
import type { SubjectPayload } from "@/lib/api/types";
import {
  createDefaultSubjectForm,
  type SubjectFormState,
} from "@/constants/admin/subjects";
import { SubjectFormModal } from "../(components)/SubjectFormModal";
import { Header } from "./(components)/Header";
import { Information } from "./(components)/Information";
import { ConnectedProgramsAndTutors } from "./(components)/ConnectedProgramsAndTutors";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

export default function AdminSubjectDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: subject, isLoading } = useSubjectDetailQuery(id);
  const { data: programsData } = useProgramsQuery({ all: "true" });
  const { data: tutorsData } = useTutorsQuery({ all: "true" });
  const updateMutation = useUpdateSubjectMutation();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formState, setFormState] = useState<SubjectFormState>(
    createDefaultSubjectForm,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const programs = useMemo(() => programsData ?? [], [programsData]);
  const tutors = useMemo(() => tutorsData ?? [], [tutorsData]);

  const connectedPrograms = useMemo(() => {
    if (!subject) return [];
    const explicitIds = new Set(
      [
        ...(subject.programIds || []).map(extractId),
        extractId(subject.programId),
      ].filter(Boolean),
    );
    const subjNameLower = (subject.name || subject.title || "").toLowerCase();

    return programs.filter((p) => {
      if (explicitIds.has(p._id)) return true;
      if (extractId(p.subjectId) === subject._id) return true;
      if ((p.subjectIds || []).some((sid) => extractId(sid) === subject._id))
        return true;
      if (subjNameLower && (p.subject || "").toLowerCase() === subjNameLower)
        return true;
      return false;
    });
  }, [subject, programs]);

  const connectedTutors = useMemo(() => {
    if (!subject) return [];
    const subjNameLower = (subject.name || subject.title || "").toLowerCase();
    const connectedProgramIds = new Set(connectedPrograms.map((p) => p._id));
    const programInstructorIds = new Set(
      connectedPrograms.flatMap((p) => [
        ...(p.instructorIds || []).map(extractId),
        extractId(p.tutorId),
      ]),
    );

    return tutors.filter((tutor) => {
      if (
        (tutor.subjectIds || []).some((sid) => extractId(sid) === subject._id)
      ) {
        return true;
      }
      if (programInstructorIds.has(tutor._id)) return true;
      if (
        (tutor.programIds || []).some((pid) =>
          connectedProgramIds.has(extractId(pid)),
        )
      ) {
        return true;
      }
      const specs = (
        tutor.specialization?.length
          ? tutor.specialization
          : tutor.subject
            ? [tutor.subject]
            : []
      ).map((s) => s.toLowerCase());
      return Boolean(subjNameLower && specs.includes(subjNameLower));
    });
  }, [subject, tutors, connectedPrograms]);

  const openEditModal = () => {
    if (!subject) return;
    setFormState({
      name: subject.name || subject.title || "",
      code: subject.code || "",
      category: subject.category || "STEM",
      description: subject.description || "",
      icon: subject.icon || subject.iconName || "BookOpen",
      color: subject.color || "#0A5C4C",
      gradeLevel: subject.gradeLevel || "Grades K-12",
      programIds: connectedPrograms.map((p) => p._id),
      status: subject.status || "active",
    });
    setFormError(null);
    setIsEditOpen(true);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject) return;
    if (!formState.name.trim()) {
      setFormError("Subject name is required.");
      return;
    }
    if (!formState.code.trim()) {
      setFormError("Subject code is required.");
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
      await updateMutation.mutateAsync({ id: subject._id, payload });
      setIsEditOpen(false);
      setNotice(`Subject "${payload.name}" updated.`);
      setTimeout(() => setNotice(null), 3500);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to update subject.",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Subject Not Found
        </h2>
        <p className="text-xs text-slate-500">
          This subject discipline does not exist or has been deleted.
        </p>
        <Link
          href="/admin/subjects"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Subjects</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <Header subject={subject} onEdit={openEditModal} />

      <Information
        subject={subject}
        connectedProgramsCount={connectedPrograms.length}
        connectedTutorsCount={connectedTutors.length}
      />

      <ConnectedProgramsAndTutors
        connectedPrograms={connectedPrograms}
        connectedTutors={connectedTutors}
      />

      <SubjectFormModal
        open={isEditOpen}
        editingSubject={subject}
        formState={formState}
        setFormState={setFormState}
        programs={programs}
        formError={formError}
        isSaving={updateMutation.isPending}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleSaveSubject}
      />
    </div>
  );
}
