"use client";

import React from "react";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import type { ProgramItem } from "@/lib/api/types";

interface ProgramSyllabusSectionProps {
  features?: string[];
  syllabus: NonNullable<ProgramItem["syllabus"]>;
  completedModules: number;
  totalModules: number;
  progressPct: number;
}

export function ProgramSyllabusSection({
  features,
  syllabus,
  completedModules,
  totalModules,
  progressPct,
}: ProgramSyllabusSectionProps) {
  return (
    <div className="space-y-6">
      {features && features.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Learning Outcomes &amp; Highlights
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5 text-xs text-slate-700"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Syllabus Modules ({totalModules})
          </h2>
          <span className="text-xs font-bold font-mono text-sky-700">
            {completedModules}/{totalModules} completed ({progressPct}%)
          </span>
        </div>

        {syllabus.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-slate-100">
            No syllabus modules added yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {syllabus.map((mod, idx) => {
              const st = mod.status || "pending";
              return (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                        st === "completed"
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                          : st === "in_progress"
                            ? "bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
                            : "bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">
                          {mod.title}
                        </h3>
                        {mod.hours && (
                          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-500">
                            {mod.hours}h
                          </span>
                        )}
                      </div>
                      {(mod.description || mod.desc) && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {mod.description || mod.desc}
                        </p>
                      )}
                      {mod.topics && mod.topics.length > 0 && (
                        <ul className="pt-1 space-y-1 text-[11px] text-slate-500 list-disc list-inside">
                          {mod.topics.map((t, ti) => (
                            <li key={ti}>{t}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 border self-start ${
                      st === "completed"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : st === "in_progress"
                          ? "bg-sky-50 text-sky-700 border-sky-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {st === "completed" && (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    {st === "in_progress" && <Clock className="w-3.5 h-3.5" />}
                    {st === "pending" && <Circle className="w-3 h-3" />}
                    <span>
                      {st === "completed"
                        ? "Completed"
                        : st === "in_progress"
                          ? "In Progress"
                          : "Pending"}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
