"use client";

import React from "react";
import {
  CheckCircle2,
  Link as LinkIcon,
  Loader2,
  Paperclip,
  RefreshCw,
  Send,
  Upload,
} from "lucide-react";
import {
  ASSIGNMENT_DETAIL_LABELS,
  SUBMISSION_UPLOAD_CONFIG,
} from "@/constants/dashboard/assignments";

interface AssignmentSubmissionCardProps {
  reportLink: string;
  onReportLinkChange: (val: string) => void;
  reportNotes: string;
  onReportNotesChange: (val: string) => void;
  fileUrl: string;
  fileName: string;
  onClearFile: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading: boolean;
  isSubmitting: boolean;
  hasExistingSubmission: boolean;
  successMsg: string | null;
  errorMsg: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export function AssignmentSubmissionCard({
  reportLink,
  onReportLinkChange,
  reportNotes,
  onReportNotesChange,
  fileUrl,
  fileName,
  onClearFile,
  onFileUpload,
  isUploading,
  isSubmitting,
  hasExistingSubmission,
  successMsg,
  errorMsg,
  onSubmit,
}: AssignmentSubmissionCardProps) {
  return (
    <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
      <h2 className="text-base font-bold text-[#0B1E2B] font-display">
        {ASSIGNMENT_DETAIL_LABELS.submissionTitle}
      </h2>

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <LinkIcon className="w-3.5 h-3.5 text-sky-600" />
            <span>{SUBMISSION_UPLOAD_CONFIG.solutionLinkLabel}</span>
          </label>
          <input
            type="url"
            value={reportLink}
            onChange={(e) => onReportLinkChange(e.target.value)}
            placeholder={SUBMISSION_UPLOAD_CONFIG.solutionLinkPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1.5">
            {SUBMISSION_UPLOAD_CONFIG.fileLabel}
          </label>
          {fileUrl ? (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800">
              <a
                href={fileUrl}
                download={fileName || true}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-bold truncate hover:underline"
              >
                <Paperclip className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {fileName || "Attached submission"}
                </span>
              </a>
              <div className="flex items-center gap-2 shrink-0">
                <label className="text-sky-700 hover:underline font-bold cursor-pointer inline-flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" />
                  <span>{SUBMISSION_UPLOAD_CONFIG.reuploadLabel}</span>
                  <input
                    type="file"
                    accept={SUBMISSION_UPLOAD_CONFIG.accept}
                    onChange={onFileUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={onClearFile}
                  className="text-rose-600 hover:underline font-bold cursor-pointer"
                >
                  {SUBMISSION_UPLOAD_CONFIG.removeLabel}
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-slate-200 hover:border-sky-400 rounded-2xl p-5 text-center cursor-pointer relative bg-slate-50/50 transition-colors">
              <input
                type="file"
                accept={SUBMISSION_UPLOAD_CONFIG.accept}
                onChange={onFileUpload}
                disabled={isUploading}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center gap-1 text-slate-500">
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                ) : (
                  <Upload className="w-4 h-4 text-sky-600" />
                )}
                <span className="font-semibold text-slate-700">
                  {isUploading
                    ? SUBMISSION_UPLOAD_CONFIG.uploadingLabel
                    : SUBMISSION_UPLOAD_CONFIG.uploadLabel}
                </span>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1.5">
            {SUBMISSION_UPLOAD_CONFIG.notesLabel}
          </label>
          <textarea
            rows={4}
            value={reportNotes}
            onChange={(e) => onReportNotesChange(e.target.value)}
            placeholder={SUBMISSION_UPLOAD_CONFIG.notesPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            isUploading ||
            (!reportLink.trim() && !fileUrl && !reportNotes.trim())
          }
          className="w-full py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          <span>
            {isSubmitting
              ? SUBMISSION_UPLOAD_CONFIG.turningInLabel
              : hasExistingSubmission
              ? "Update Submission"
              : SUBMISSION_UPLOAD_CONFIG.turnInLabel}
          </span>
        </button>
      </form>
    </div>
  );
}
