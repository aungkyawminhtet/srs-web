"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import {
  GRADING_FEEDBACK_PRESETS,
  INSTRUCTOR_ASSIGNMENT_DETAIL_COPY,
} from "@/constants/instructor/assignments";

interface SubmissionGradeFormProps {
  maxPoints: number;
  grade: string;
  onGradeChange: (value: string) => void;
  feedback: string;
  onFeedbackChange: (value: string) => void;
  savedToast: boolean;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function SubmissionGradeForm({
  maxPoints,
  grade,
  onGradeChange,
  feedback,
  onFeedbackChange,
  savedToast,
  isSaving,
  onSubmit,
}: SubmissionGradeFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4 text-xs"
    >
      <div>
        <label className="block font-bold text-slate-700 mb-1.5">
          Score (Max {maxPoints})
        </label>
        <input
          type="number"
          min={0}
          max={maxPoints}
          value={grade}
          onChange={(e) => onGradeChange(e.target.value)}
          placeholder="e.g. 95"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#0A5C4C]"
        />
      </div>

      <div>
        <label className="block font-bold text-slate-700 mb-1.5">
          Instructor Feedback
        </label>
        <textarea
          rows={4}
          value={feedback}
          onChange={(e) => onFeedbackChange(e.target.value)}
          placeholder="Write constructive feedback..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-[#0A5C4C]"
        />
        <div className="flex flex-wrap gap-1.5 pt-2">
          {GRADING_FEEDBACK_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onFeedbackChange(preset)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-[11px] font-medium text-slate-600 hover:text-[#0A5C4C] transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        {savedToast ? (
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            {INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.savedToastText}
          </span>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={isSaving}
          className="px-4 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isSaving
            ? INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.savingGradeLabel
            : INSTRUCTOR_ASSIGNMENT_DETAIL_COPY.saveGradeLabel}
        </button>
      </div>
    </form>
  );
}
