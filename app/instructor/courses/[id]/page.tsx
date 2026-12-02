"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Clock,
  Circle,
  Award,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useProgramQuery, useUpdateProgramMutation } from "@/hooks/api";

type ModuleStatus = "pending" | "in_progress" | "completed";

interface SyllabusModule {
  moduleNumber?: number;
  title: string;
  description?: string;
  desc?: string;
  hours?: number;
  status?: ModuleStatus;
}

const MODULE_STATUS_OPTIONS: Array<{
  value: ModuleStatus;
  label: string;
  activeClass: string;
}> = [
  {
    value: "pending",
    label: "Pending",
    activeClass: "bg-slate-100 text-slate-700 border-slate-300",
  },
  {
    value: "in_progress",
    label: "In Progress",
    activeClass: "bg-sky-50 text-sky-700 border-sky-300",
  },
  {
    value: "completed",
    label: "Completed",
    activeClass: "bg-emerald-50 text-emerald-700 border-emerald-300",
  },
];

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
        <h2 className="text-lg font-bold text-slate-800">Course Not Found</h2>
        <Link
          href="/instructor/courses"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Courses</span>
        </Link>
      </div>
    );
  }

  const modules: SyllabusModule[] = program.syllabus ?? [];
  const totalModules = modules.length;
  const completedCount = modules.filter((m) => m.status === "completed").length;
  const inProgressCount = modules.filter((m) => m.status === "in_progress").length;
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

  const openEditModal = (mod: SyllabusModule, idx: number) => {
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
      const nextCompleted = nextModules.filter((m) => m.status === "completed").length;
      const nextPct =
        nextModules.length > 0
          ? Math.round((nextCompleted / nextModules.length) * 100)
          : 0;
      showNotice(
        nextPct === 100
          ? "All modules completed! Certificates issued to approved students."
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
        hours: parsedHours && !Number.isNaN(parsedHours) ? parsedHours : undefined,
        status: modStatus,
      };
    } else {
      nextModules.push({
        moduleNumber: nextModules.length + 1,
        title: modTitle.trim(),
        description: modDesc.trim(),
        desc: modDesc.trim(),
        hours: parsedHours && !Number.isNaN(parsedHours) ? parsedHours : undefined,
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

      {/* Clean Single-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/instructor/courses"
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            {program.title}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={`/programs/${program.slug || program._id}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-[#0A5C4C]"
          >
            <span>Public Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Module</span>
          </button>
        </div>
      </div>

      {/* Program Completion Progress Bar */}
      {totalModules > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900">Program Completion Progress</p>
              <p className="text-[11px] text-slate-500">
                {completedCount} of {totalModules} modules completed
                {inProgressCount > 0 ? ` · ${inProgressCount} in progress` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {progressPercent === 100 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span>Certificates Issued</span>
                </span>
              )}
              <span className="text-sm font-black font-mono text-sky-700">
                {progressPercent}%
              </span>
            </div>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                progressPercent === 100 ? "bg-emerald-500" : "bg-sky-500"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Modules List */}
      {modules.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
          <BookOpen className="w-9 h-9 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">No syllabus modules yet</h3>
          <p className="text-xs text-slate-400">
            Click &quot;Add Module&quot; to build the curriculum breakdown displayed on the public program page.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {modules.map((mod, idx) => {
            const currentStatus: ModuleStatus = mod.status || "pending";
            const isSavingThis = updatingIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                      currentStatus === "completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : currentStatus === "in_progress"
                        ? "bg-sky-50 text-sky-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {currentStatus === "completed" ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      String(idx + 1).padStart(2, "0")
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{mod.title}</h3>
                      {mod.hours && (
                        <Badge variant="outline" className="text-[10px] text-slate-500">
                          {mod.hours}h
                        </Badge>
                      )}
                    </div>
                    {(mod.description || mod.desc) && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {mod.description || mod.desc}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-50 border border-slate-200/80 rounded-xl">
                    {MODULE_STATUS_OPTIONS.map((opt) => {
                      const active = currentStatus === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isSavingThis || updateMutation.isPending}
                          onClick={() => handleStatusChange(idx, opt.value)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-60 ${
                            active
                              ? opt.activeClass
                              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-white"
                          }`}
                        >
                          {opt.value === "completed" && <CheckCircle2 className="w-3 h-3" />}
                          {opt.value === "in_progress" && <Clock className="w-3 h-3" />}
                          {opt.value === "pending" && <Circle className="w-2.5 h-2.5" />}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => openEditModal(mod, idx)}
                    className="p-1.5 hover:bg-sky-50 rounded-lg text-sky-700 cursor-pointer"
                    title="Edit Module"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteModule(idx)}
                    className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                    title="Delete Module"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Module Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-lg font-black text-[#0B1E2B] font-display">
                {editingIndex !== null ? "Edit Module" : "Add Module"}
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModule} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Module Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  placeholder="Enter module title"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={modHours}
                    onChange={(e) => setModHours(e.target.value)}
                    placeholder="Enter hours"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Module Status
                  </label>
                  <select
                    value={modStatus}
                    onChange={(e) => setModStatus(e.target.value as ModuleStatus)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Description &amp; Learning Topics
                </label>
                <textarea
                  rows={3}
                  value={modDesc}
                  onChange={(e) => setModDesc(e.target.value)}
                  placeholder="Enter module description"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="px-5 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {updateMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
