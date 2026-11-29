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
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useProgramQuery, useUpdateProgramMutation } from "@/hooks/api";

interface SyllabusModule {
  moduleNumber?: number;
  title: string;
  description?: string;
  desc?: string;
  hours?: number;
}

export default function CourseOutlineEditorPage() {
  const params = useParams();
  const courseId = (params?.id as string) || "";

  const { data: program, isLoading } = useProgramQuery(courseId);
  const updateMutation = useUpdateProgramMutation();

  const [notice, setNotice] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [modHours, setModHours] = useState(2);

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

  const openAddModal = () => {
    setEditingIndex(null);
    setModTitle("");
    setModDesc("");
    setModHours(2);
    setIsAddOpen(true);
  };

  const openEditModal = (mod: SyllabusModule, idx: number) => {
    setEditingIndex(idx);
    setModTitle(mod.title);
    setModDesc(mod.description || mod.desc || "");
    setModHours(mod.hours || 2);
    setIsAddOpen(true);
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modTitle.trim()) return;

    const nextModules = [...modules];
    if (editingIndex !== null) {
      nextModules[editingIndex] = {
        moduleNumber: editingIndex + 1,
        title: modTitle.trim(),
        description: modDesc.trim(),
        desc: modDesc.trim(),
        hours: Number(modHours) || 2,
      };
    } else {
      nextModules.push({
        moduleNumber: nextModules.length + 1,
        title: modTitle.trim(),
        description: modDesc.trim(),
        desc: modDesc.trim(),
        hours: Number(modHours) || 2,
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
          {modules.map((mod, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  0{idx + 1}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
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

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(mod, idx)}
                  className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 cursor-pointer"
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
          ))}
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
                  placeholder="e.g. Linear Equations & Balancing"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Estimated Hours
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={modHours}
                  onChange={(e) => setModHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Description &amp; Learning Topics
                </label>
                <textarea
                  rows={3}
                  value={modDesc}
                  onChange={(e) => setModDesc(e.target.value)}
                  placeholder="Key skills and milestones covered in this unit..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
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
