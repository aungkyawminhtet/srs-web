"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import type { AdminProgramRow } from "@/constants/admin/programs";

interface DeleteProgramModalProps {
  program: AdminProgramRow | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteProgramModal({
  program,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteProgramModalProps) {
  if (!program) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in-95">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">Delete Program</h3>
        <p className="text-xs text-slate-500 mt-1">
          Are you sure you want to delete{" "}
          <strong className="text-slate-800">{program.name}</strong>? This
          removes the course pathway from MongoDB and unlinks connected subjects
          and instructors.
        </p>

        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete Program"}
          </button>
        </div>
      </div>
    </div>
  );
}
