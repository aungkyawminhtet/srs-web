"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  useProgramsQuery,
  useCreateProgramMutation,
  useUpdateProgramMutation,
  useDeleteProgramMutation,
  useSubjectsQuery,
  useCreateSubjectMutation,
  useTutorsQuery,
  useAllEnrollmentsQuery,
} from "@/hooks/api";
import {
  BASE_SUBJECT_OPTIONS,
  FORMAT_OPTIONS,
  GRADE_OPTIONS,
  PROGRAM_DEFAULTS,
  buildDefaultOutcomes,
  buildDefaultSyllabus,
  createEmptyProgramForm,
  type AdminProgramFormState,
  type AdminProgramRow,
  type SyllabusModuleFormItem,
} from "@/constants/admin/programs";
import { ProgramsHeader } from "./(components)/ProgramsHeader";
import { ProgramsSummaryStats } from "./(components)/ProgramsSummaryStats";
import { ProgramsTable } from "./(components)/ProgramsTable";
import { ProgramFormModal } from "./(components)/ProgramFormModal";
import { DeleteProgramModal } from "./(components)/DeleteProgramModal";

export type {
  AdminProgramFormState,
  AdminProgramRow,
  SyllabusModuleFormItem,
};

const parsePriceNumber = (priceText: string): number => {
  const num = parseFloat(priceText.replace(/[^0-9.]/g, ""));
  return Number.isNaN(num) ? PROGRAM_DEFAULTS.fallbackPriceNumber : num;
};

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

export default function AdminProgramsPage() {
  const [selectedTab, setSelectedTab] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: dbPrograms, isLoading: isProgramsLoading } = useProgramsQuery({
    all: "true",
  });
  const { data: dbSubjects } = useSubjectsQuery();
  const createSubjectMutation = useCreateSubjectMutation();
  const { data: dbTutors } = useTutorsQuery({ all: "true" });
  const { data: dbEnrollments } = useAllEnrollmentsQuery({ summary: "true" });
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const createMutation = useCreateProgramMutation();
  const updateMutation = useUpdateProgramMutation();
  const deleteMutation = useDeleteProgramMutation();

  const subjectOptions = useMemo(() => {
    const dynamicNames = (dbSubjects || [])
      .map((s) => s.name || s.title)
      .filter((n): n is string => Boolean(n));
    return Array.from(new Set([...dynamicNames, ...BASE_SUBJECT_OPTIONS]));
  }, [dbSubjects]);

  const programs: AdminProgramRow[] = useMemo(() => {
    if (!dbPrograms) return [];
    return dbPrograms.map((p) => {
      const formatVal = p.format || PROGRAM_DEFAULTS.format;
      const durationVal = p.duration || PROGRAM_DEFAULTS.duration;
      const lessonsVal = p.lessonsCount || PROGRAM_DEFAULTS.lessonsCount;
      const statusVal: "Published" | "Draft" | "Archived" =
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
            : PROGRAM_DEFAULTS.fallbackPriceText);

      const subjName = p.subject || p.curriculum || PROGRAM_DEFAULTS.subject;
      const directSubjId = extractId(p.subjectId);
      const matchedSubjDoc =
        (dbSubjects || []).find((s) => s._id === directSubjId) ||
        (dbSubjects || []).find(
          (s) =>
            (s.name || s.title || "").toLowerCase() === subjName.toLowerCase(),
        );

      const fromProgIds = (p.instructorIds || [])
        .map(extractId)
        .filter(Boolean);
      const leadId = extractId(p.tutorId);
      const fromTutors = (dbTutors || [])
        .filter((t) =>
          (t.programIds || []).some((pid) => extractId(pid) === p._id),
        )
        .map((t) => t._id);
      const mergedInstructorIds = Array.from(
        new Set([...fromProgIds, ...(leadId ? [leadId] : []), ...fromTutors]),
      );

      const savedFeatures =
        p.features && p.features.length > 0
          ? p.features
          : buildDefaultOutcomes(subjName);

      const savedSyllabus: SyllabusModuleFormItem[] =
        p.syllabus && p.syllabus.length > 0
          ? p.syllabus.map((m, idx) => {
              const desc = m.description || m.desc || "";
              const topicsArr =
                m.topics && m.topics.length > 0
                  ? m.topics
                  : [
                      desc || "Guided concept walkthrough",
                      "Interactive practice & feedback",
                    ];
              return {
                title: m.title || `Module ${idx + 1}`,
                description: desc,
                hours: m.hours,
                topicsText: topicsArr.join("\n"),
                status: m.status || "pending",
              };
            })
          : buildDefaultSyllabus(subjName);

      const rawSyllabus = p.syllabus || [];
      const totalModules = rawSyllabus.length;
      const completedModules = rawSyllabus.filter(
        (m) => m.status === "completed",
      ).length;
      const computedProgress =
        totalModules > 0
          ? Math.round((completedModules / totalModules) * 100)
          : p.progress ?? 0;

      const enrolledStudentKeys = new Set(
        (dbEnrollments || [])
          .filter(
            (enr) =>
              enr.status !== "rejected" &&
              (extractId(enr.programId) === p._id ||
                (enr.programTitle || "").toLowerCase() ===
                  p.title.toLowerCase()),
          )
          .map(
            (enr) =>
              extractId(enr.studentId) ||
              (enr.studentEmail || "").toLowerCase().trim() ||
              enr._id,
          ),
      );

      return {
        id: p._id,
        slug: p.slug,
        name: p.title,
        headline: p.headline && p.headline !== p.description ? p.headline : "",
        subject: matchedSubjDoc?.name || matchedSubjDoc?.title || subjName,
        subjectId: matchedSubjDoc?._id || directSubjId || "",
        grades: p.gradeLevel || p.level || PROGRAM_DEFAULTS.grades,
        format: formatVal,
        price: priceVal,
        duration: durationVal,
        lessonsCount: lessonsVal,
        scheduleOptions:
          p.scheduleOptions || PROGRAM_DEFAULTS.scheduleOptions,
        iconName: p.iconName || PROGRAM_DEFAULTS.iconName,
        promise: p.description || "",
        overview: p.overview || p.description || "",
        features: savedFeatures,
        syllabus: savedSyllabus,
        instructorIds: mergedInstructorIds,
        mentorsCount: mergedInstructorIds.length,
        studentsCount: enrolledStudentKeys.size,
        progress: computedProgress,
        completedModules,
        totalModules,
        state: statusVal,
        delivery: `${formatVal} · ${durationVal} · ${lessonsVal} lessons`,
        thumbnail: p.thumbnail || "",
      };
    });
  }, [dbPrograms, dbSubjects, dbTutors, dbEnrollments]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formState, setFormState] = useState<AdminProgramFormState>(() =>
    createEmptyProgramForm(),
  );
  const [deletingProgram, setDeletingProgram] =
    useState<AdminProgramRow | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const openCreateModal = () => {
    setFormError(null);
    setFormMode("create");
    setFormState(createEmptyProgramForm());
    setIsFormOpen(true);
  };

  const openEditModal = (program: AdminProgramRow) => {
    setFormError(null);
    setFormMode("edit");
    setFormState({
      ...program,
      features: [...program.features],
      syllabus: program.syllabus.map((m) => ({ ...m })),
      instructorIds: [...program.instructorIds],
    });
    setIsFormOpen(true);
  };

  const handleQuickAddSubject = async () => {
    const cleanName = newSubjectName.trim();
    if (!cleanName) return;
    try {
      const code =
        cleanName
          .replace(/[^a-zA-Z0-9]+/g, "")
          .slice(0, 6)
          .toUpperCase() || `SUB${Date.now().toString().slice(-3)}`;
      const created = await createSubjectMutation.mutateAsync({
        name: cleanName,
        title: cleanName,
        code,
        description: `${cleanName} curriculum`,
        status: "active",
      });
      setFormState((prev) => ({
        ...prev,
        subjectId: created._id,
        subject: created.name || created.title || cleanName,
      }));
      setNewSubjectName("");
      setIsAddingSubject(false);
      showNotice(`Subject "${cleanName}" added and selected.`);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create subject.",
      );
    }
  };

  const handleSubjectSelect = (val: string) => {
    if (!val || val === "none") {
      setFormState((prev) => ({
        ...prev,
        subjectId: "",
        subject: PROGRAM_DEFAULTS.subject,
      }));
      return;
    }
    const byId = (dbSubjects || []).find((s) => s._id === val);
    if (byId) {
      const sName = byId.name || byId.title || PROGRAM_DEFAULTS.subject;
      setFormState((prev) => ({
        ...prev,
        subjectId: byId._id,
        subject: sName,
      }));
    } else {
      const byName = (dbSubjects || []).find(
        (s) => (s.name || s.title || "").toLowerCase() === val.toLowerCase(),
      );
      setFormState((prev) => ({
        ...prev,
        subjectId: byName?._id || "",
        subject: val,
      }));
    }
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      setFormError("Program title is required.");
      return;
    }

    setFormError(null);
    const numericFee = parsePriceNumber(formState.price);
    const cleanedFeatures = formState.features
      .map((f) => f.trim())
      .filter(Boolean);
    const cleanedSyllabus = formState.syllabus
      .filter((m) => m.title.trim() || m.description.trim())
      .map((m, idx) => ({
        moduleNumber: idx + 1,
        title: m.title.trim() || `Module ${idx + 1}`,
        desc: m.description.trim(),
        description: m.description.trim(),
        hours: m.hours ? Number(m.hours) : undefined,
        topics: m.topicsText
          .split("\n")
          .map((t) => t.trim())
          .filter(Boolean),
        status: m.status || "pending",
      }));

    const overviewText =
      formState.overview.trim() ||
      formState.promise.trim() ||
      `Personalized ${formState.subject} pathway tailored to student pace and curriculum.`;

    const payload = {
      title: formState.name.trim(),
      headline: formState.headline.trim(),
      subject: formState.subjectId
        ? formState.subject
        : formState.subject || PROGRAM_DEFAULTS.subject,
      subjectId: formState.subjectId || undefined,
      subjectIds: formState.subjectId ? [formState.subjectId] : [],
      curriculum: formState.subject,
      category: formState.subject,
      gradeLevel: formState.grades,
      level: formState.grades,
      format: formState.format,
      duration: formState.duration.trim() || PROGRAM_DEFAULTS.duration,
      lessonsCount: Number(formState.lessonsCount) || PROGRAM_DEFAULTS.lessonsCount,
      scheduleOptions:
        formState.scheduleOptions.trim() || PROGRAM_DEFAULTS.scheduleOptions,
      iconName: formState.iconName || PROGRAM_DEFAULTS.iconName,
      description: formState.promise.trim() || overviewText,
      overview: overviewText,
      features: cleanedFeatures,
      syllabus: cleanedSyllabus,
      instructorIds: formState.instructorIds,
      tuitionFee: numericFee,
      price: numericFee,
      priceText: formState.price.trim() || `$${numericFee}/month`,
      thumbnail: formState.thumbnail,
      status:
        formState.state === "Published"
          ? ("active" as const)
          : formState.state === "Draft"
            ? ("draft" as const)
            : ("archived" as const),
      isActive: formState.state === "Published",
    };

    try {
      if (formMode === "edit" && formState.id) {
        await updateMutation.mutateAsync({
          id: formState.id,
          payload,
        });
        showNotice(`Program "${formState.name}" updated!`);
      } else {
        await createMutation.mutateAsync(payload);
        showNotice(`Program "${formState.name}" created!`);
      }
      setIsFormOpen(false);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save program.",
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProgram) return;
    try {
      await deleteMutation.mutateAsync(deletingProgram.id);
      showNotice(`Program "${deletingProgram.name}" deleted.`);
      setDeletingProgram(null);
    } catch (err: unknown) {
      alert(
        "Failed to delete program: " +
          (err instanceof Error ? err.message : "Unknown error"),
      );
    }
  };

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      if (selectedTab === "published" && p.state !== "Published") return false;
      if (selectedTab === "drafts" && p.state !== "Draft") return false;
      if (
        subjectFilter !== "all" &&
        p.subject.toLowerCase() !== subjectFilter.toLowerCase()
      ) {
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
  }, [programs, selectedTab, subjectFilter, searchQuery]);

  const subjectSelectOptions = useMemo(() => {
    const dbOpts = (dbSubjects || []).map((s) => ({
      value: s._id,
      label: s.code
        ? `${s.name || s.title} (${s.code})`
        : `${s.name || s.title}`,
    }));
    return [{ value: "none", label: "None" }, ...dbOpts];
  }, [dbSubjects]);

  const dynamicLevelOptions = useMemo(() => {
    const fromDb = programs
      .map((p) => p.grades)
      .filter((v): v is string => Boolean(v && v.trim()));
    return Array.from(new Set([...fromDb, ...GRADE_OPTIONS]));
  }, [programs]);

  const dynamicFormatOptions = useMemo(() => {
    const fromDb = programs
      .map((p) => p.format)
      .filter((v): v is string => Boolean(v && v.trim()));
    return Array.from(new Set([...fromDb, ...FORMAT_OPTIONS]));
  }, [programs]);

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <ProgramsHeader onCreate={openCreateModal} />

      <ProgramsSummaryStats programs={programs} />

      <ProgramsTable
        programs={filteredPrograms}
        isLoading={isProgramsLoading}
        subjectOptions={subjectOptions}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTab={selectedTab}
        onSelectedTabChange={setSelectedTab}
        subjectFilter={subjectFilter}
        onSubjectFilterChange={setSubjectFilter}
        onEdit={openEditModal}
        onDelete={setDeletingProgram}
      />

      <ProgramFormModal
        open={isFormOpen}
        formMode={formMode}
        formState={formState}
        setFormState={setFormState}
        formError={formError}
        isSaving={isSaving}
        subjectSelectOptions={subjectSelectOptions}
        dynamicLevelOptions={dynamicLevelOptions}
        dynamicFormatOptions={dynamicFormatOptions}
        tutors={dbTutors ?? []}
        isAddingSubject={isAddingSubject}
        setIsAddingSubject={setIsAddingSubject}
        newSubjectName={newSubjectName}
        setNewSubjectName={setNewSubjectName}
        isCreatingSubject={createSubjectMutation.isPending}
        onQuickAddSubject={handleQuickAddSubject}
        onSubjectSelect={handleSubjectSelect}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveSubmit}
      />

      <DeleteProgramModal
        program={deletingProgram}
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeletingProgram(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
