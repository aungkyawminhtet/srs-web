"use client";

import React from "react";
import { Award, CheckCircle2, Printer, X, ShieldCheck } from "lucide-react";

interface CertificateModalProps {
  open: boolean;
  onClose: () => void;
  studentName: string;
  programTitle: string;
  advisorName?: string;
  subject?: string;
  modulesCount?: number;
  certificateCode?: string;
  issuedAt?: string;
}

export function CertificateModal({
  open,
  onClose,
  studentName,
  programTitle,
  advisorName = "Academic Faculty",
  subject,
  modulesCount,
  certificateCode,
  issuedAt,
}: CertificateModalProps) {
  if (!open) return null;

  const formattedDate = issuedAt
    ? new Date(issuedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

  const displayCode =
    certificateCode ||
    `CERT-${new Date().getFullYear()}-${programTitle
      .replace(/[^A-Z0-9]/gi, "")
      .slice(0, 6)
      .toUpperCase()}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:bg-white print:p-0">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-5 sm:p-8 shadow-2xl border border-slate-200 relative print:shadow-none print:border-none print:max-w-none print:rounded-none">
        {/* Top Controls (hidden when printing) */}
        <div className="flex items-center justify-between gap-3 mb-5 print:hidden">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
            <Award className="w-4 h-4 text-amber-600" />
            <span>Program Achievement Unlocked</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Canvas */}
        <div className="relative rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-sky-50/70 via-white to-amber-50/40 p-6 sm:p-10 text-center overflow-hidden">
          {/* Decorative inner frame */}
          <div className="absolute inset-3 rounded-xl border border-sky-200/70 pointer-events-none" />

          <div className="relative z-10 space-y-6">
            {/* Emblem */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-sky-200">
                <Award className="w-9 h-9" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-sky-700">
                Technoverse Myanmar
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display tracking-tight">
                Certificate of Completion
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-500">
              This is proudly presented to
            </p>

            {/* Student Name */}
            <div className="py-2 border-y border-sky-200/80 max-w-md mx-auto">
              <div className="text-2xl sm:text-4xl font-black text-slate-900 font-display">
                {studentName}
              </div>
            </div>

            {/* Program Details */}
            <div className="space-y-2 max-w-lg mx-auto">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                for successfully completing all syllabus modules and academic requirements of
              </p>
              <div className="text-lg sm:text-xl font-extrabold text-sky-700">
                {programTitle}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {subject && (
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-100/80 text-sky-800 text-[11px] font-semibold">
                    {subject}
                  </span>
                )}
                {modulesCount && modulesCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100/80 text-emerald-800 text-[11px] font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{modulesCount} Modules Completed (100%)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Footer Signatures & Verification */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 mt-4 border-t border-slate-200/80 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-slate-900">{advisorName}</div>
                <div className="text-[11px] text-slate-400">Lead Instructor / Advisor</div>
              </div>

              <div className="flex flex-col items-center justify-center gap-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>{displayCode}</span>
                </div>
                <div className="text-[10px] text-slate-400">Verified Certificate ID</div>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-slate-900">{formattedDate}</div>
                <div className="text-[11px] text-slate-400">Date of Issue</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
