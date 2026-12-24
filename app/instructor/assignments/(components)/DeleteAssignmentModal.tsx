"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import type { AssignmentItem } from "@/lib/api/types";

interface DeleteAssignmentModalProps {
  item: AssignmentItem;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteAssignmentModal({
  item,
  isDeleting,
  onConfirm,
  onClose,
}: DeleteAssignmentModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">
          Delete Assignment
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Delete <strong className="text-slate-800">{item.title}</strong>?
        </p>
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
