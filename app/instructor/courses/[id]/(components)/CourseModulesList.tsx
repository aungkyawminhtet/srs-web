"use client";

import React from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Edit2,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  COURSE_SYLLABUS_EDITOR_COPY,
  MODULE_STATUS_OPTIONS,
  type ModuleStatus,
  type SyllabusModuleItem,
} from "@/constants/instructor/courses";

interface CourseModulesListProps {
  modules: SyllabusModuleItem[];
  updatingIdx: number | null;
  isUpdating: boolean;
  onStatusChange: (idx: number, nextStatus: ModuleStatus) => void;
  onEditModule: (mod: SyllabusModuleItem, idx: number) => void;
  onDeleteModule: (idx: number) => void;
}

export function CourseModulesList({
  modules,
  updatingIdx,
  isUpdating,
  onStatusChange,
  onEditModule,
  onDeleteModule,
}: CourseModulesListProps) {
  if (modules.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
        <BookOpen className="w-9 h-9 text-slate-300 mx-auto" />
        <h3 className="text-sm font-bold text-slate-700">
          {COURSE_SYLLABUS_EDITOR_COPY.emptyModulesTitle}
        </h3>
        <p className="text-xs text-slate-400">
          {COURSE_SYLLABUS_EDITOR_COPY.emptyModulesDescription}
        </p>
      </div>
    );
  }

  return (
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
                  <h3 className="text-sm font-bold text-slate-900">
                    {mod.title}
                  </h3>
                  {mod.hours && (
                    <Badge
                      variant="outline"
                      className="text-[10px] text-slate-500"
                    >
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
                      disabled={isSavingThis || isUpdating}
                      onClick={() => onStatusChange(idx, opt.value)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-60 ${
                        active
                          ? opt.activeClass
                          : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-white"
                      }`}
                    >
                      {opt.value === "completed" && (
                        <CheckCircle2 className="w-3 h-3" />
                      )}
                      {opt.value === "in_progress" && (
                        <Clock className="w-3 h-3" />
                      )}
                      {opt.value === "pending" && (
                        <Circle className="w-2.5 h-2.5" />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onEditModule(mod, idx)}
                className="p-1.5 hover:bg-sky-50 rounded-lg text-sky-700 cursor-pointer"
                title={COURSE_SYLLABUS_EDITOR_COPY.editModuleLabel}
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteModule(idx)}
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
  );
}
