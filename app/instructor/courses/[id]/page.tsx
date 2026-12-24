"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useProgramQuery, useUpdateProgramMutation } from "@/hooks/api";
import {
  COURSE_SYLLABUS_EDITOR_COPY,
  type ModuleStatus,
  type SyllabusModuleItem,
} from "@/constants/instructor/courses";
import { CourseSyllabusHeader } from "./(components)/CourseSyllabusHeader";
import { CourseCompletionProgressCard } from "./(components)/CourseCompletionProgressCard";
import { CourseModulesList } from "./(components)/CourseModulesList";
import { CourseModuleFormModal } from "./(components)/CourseModuleFormModal";

export default function CourseOutlineEditorPage() {
  const params = useParams();
  const courseId = (params?.id as string) || "";

  const { data: program, isLoading } = useProgramQuery(courseId);
  const updateMutation = useUpdateProgramMutation();

  const [notice, setNotice] = useState<string | null>(null);
  const [updatingIdx, setUpdatingIdx] = useState<number | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [modHours, setModHours] = useState<string>("");
  const [modStatus, setModStatus] = useState<ModuleStatus>("pending");

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">
          {COURSE_SYLLABUS_EDITOR_COPY.notFoundTitle}
        </h2>
        <Link
          href={COURSE_SYLLABUS_EDITOR_COPY.backHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{COURSE_SYLLABUS_EDITOR_COPY.backLabel}</span>
        </Link>
      </div>
    );
  }

  const modules: SyllabusModuleItem[] = program.syllabus ?? [];
  const totalModules = modules.length;
  const completedCount = modules.filter((m) => m.status === "completed").length;
  const inProgressCount = modules.filter(
    (m) => m.status === "in_progress"
  ).length;
  const progressPercent =
    totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

  const openAddModal = () => {
    setEditingIndex(null);
    setModTitle("");
    setModDesc("");
    setModHours("");
    setModStatus("pending");
    setIsAddOpen(true);
  };

  const openEditModal = (mod: SyllabusModuleItem, idx: number) => {
    setEditingIndex(idx);
    setModTitle(mod.title);
    setModDesc(mod.description || mod.desc || "");
    setModHours(mod.hours ? String(mod.hours) : "");
    setModStatus(mod.status || "pending");
    setIsAddOpen(true);
  };

  const handleStatusChange = async (idx: number, nextStatus: ModuleStatus) => {
    setUpdatingIdx(idx);
    try {
      const nextModules = modules.map((m, i) => ({
        ...m,
        moduleNumber: i + 1,
        status: i === idx ? nextStatus : m.status || "pending",
      }));
      await updateMutation.mutateAsync({
        id: program._id,
        payload: { syllabus: nextModules },
      });
      const nextCompleted = nextModules.filter(
        (m) => m.status === "completed"
      ).length;
      const nextPct =
        nextModules.length > 0
          ? Math.round((nextCompleted / nextModules.length) * 100)
          : 0;
      showNotice(
        nextPct === 100
          ? COURSE_SYLLABUS_EDITOR_COPY.allCompletedNotice
          : `Module status updated (${nextPct}% complete).`
      );
    } finally {
      setUpdatingIdx(null);
    }
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modTitle.trim()) return;

    const parsedHours = modHours.trim() ? Number(modHours) : undefined;
    const nextModules = [...modules];
    if (editingIndex !== null) {
      nextModules[editingIndex] = {
        moduleNumber: editingIndex + 1,
        title: modTitle.trim(),
        description: modDesc.trim(),
        desc: modDesc.trim(),
        hours:
          parsedHours && !Number.isNaN(parsedHours) ? parsedHours : undefined,
        status: modStatus,
      };
    } else {
      nextModules.push({
        moduleNumber: nextModules.length + 1,
        title: modTitle.trim(),
        description: modDesc.trim(),
        desc: modDesc.trim(),
        hours:
          parsedHours && !Number.isNaN(parsedHours) ? parsedHours : undefined,
        status: modStatus,
      });
    }

    await updateMutation.mutateAsync({
      id: program._id,
      payload: { syllabus: nextModules },
    });

    showNotice(editingIndex !== null ? "Module updated." : "Module added.");
    setIsAddOpen(false);
  };

  const handleDeleteModule = async (idx: number) => {
    const nextModules = modules
      .filter((_, i) => i !== idx)
      .map((m, i) => ({ ...m, moduleNumber: i + 1 }));

    await updateMutation.mutateAsync({
      id: program._id,
      payload: { syllabus: nextModules },
    });
    showNotice("Module removed.");
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      <CourseSyllabusHeader
        programId={program._id}
        programTitle={program.title}
        onAddModule={openAddModal}
      />

      <CourseCompletionProgressCard
        totalModules={totalModules}
        completedCount={completedCount}
        inProgressCount={inProgressCount}
        progressPercent={progressPercent}
      />

      <CourseModulesList
        modules={modules}
        updatingIdx={updatingIdx}
        isUpdating={updateMutation.isPending}
        onStatusChange={handleStatusChange}
        onEditModule={openEditModal}
        onDeleteModule={handleDeleteModule}
      />

      {isAddOpen && (
        <CourseModuleFormModal
          isEditing={editingIndex !== null}
          modTitle={modTitle}
          onTitleChange={setModTitle}
          modHours={modHours}
          onHoursChange={setModHours}
          modStatus={modStatus}
          onStatusChange={setModStatus}
          modDesc={modDesc}
          onDescChange={setModDesc}
          isSaving={updateMutation.isPending}
          onSubmit={handleSaveModule}
          onClose={() => setIsAddOpen(false)}
        />
      )}
    </div>
  );
}
