"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import type { LearnerAttendanceRow } from "@/constants/admin/attendance";

interface LearnerProgressModalProps {
  learner: LearnerAttendanceRow | null;
  onClose: () => void;
}

export function LearnerProgressModal({
  learner,
  onClose,
}: LearnerProgressModalProps) {
  if (!learner) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-black text-[#0B1E2B] font-display">
          {learner.name}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {learner.program} · Tutor: {learner.tutor}
        </p>
        <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Attendance
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              {learner.attendance}
            </span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Practice Trend
            </span>
            <span className="font-bold text-[#0A5C4C] mt-0.5 block">
              {learner.practice}
            </span>
          </div>
        </div>
        <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mt-3 leading-relaxed">
          {learner.note}
        </p>
        <div className="mt-5 flex items-center justify-between gap-2">
          <Link
            href={`/admin/attendance/${learner._id}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A5C4C] hover:underline"
          >
            <span>Open Full Attendance Record</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
