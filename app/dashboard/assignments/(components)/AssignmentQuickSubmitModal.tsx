"use client";

import React from "react";
import {
  Upload,
  CheckCircle2,
  X,
  Send,
  Link as LinkIcon,
  ExternalLink,
  Download,
  Paperclip,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AssignmentItem } from "@/lib/api/types";
import { SUBMISSION_UPLOAD_CONFIG } from "@/constants/dashboard/assignments";
import type { AssignmentSubmissionEntry } from "./AssignmentsListCard";

export function isVideoAssetUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov|ogg|avi)(\?.*)?$/i.test(url);
}

export function isImageAssetUrl(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith("data:image/") ||
    /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url)
  );
}

interface AssignmentQuickSubmitModalProps {
  assignment: AssignmentItem;
  existingSubmission?: AssignmentSubmissionEntry;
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
  successMsg: string | null;
  errorMsg: string | null;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function AssignmentQuickSubmitModal({
  assignment,
  existingSubmission,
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
  successMsg,
  errorMsg,
  onSubmit,
  onClose,
}: AssignmentQuickSubmitModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-4 relative my-6 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-8 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="bg-sky-50 text-sky-700 border-sky-200"
            >
              {assignment.topic || "Homework"}
            </Badge>
            <span className="text-xs text-slate-500">
              {assignment.courseTitle || assignment.course} ·{" "}
              {assignment.maxPoints ?? 100} pts
            </span>
          </div>
          <h2 className="text-xl font-black text-[#0B1E2B] font-display">
            {assignment.title}
          </h2>
          {(assignment.description || assignment.meta) && (
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              {assignment.description || assignment.meta}
            </p>
          )}

          {(assignment.referenceUrl || assignment.attachmentUrl) && (
            <div className="pt-2 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {assignment.referenceUrl && (
                  <a
                    href={assignment.referenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-700 hover:bg-sky-100"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Assignment Link</span>
                  </a>
                )}
                {assignment.attachmentUrl && (
                  <a
                    href={assignment.attachmentUrl}
                    download={assignment.attachmentName || true}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-700 hover:bg-sky-100"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      Download {assignment.attachmentName || "File"}
                    </span>
                  </a>
                )}
              </div>

              {isVideoAssetUrl(assignment.attachmentUrl) && (
                <video
                  src={assignment.attachmentUrl}
                  controls
                  className="w-full rounded-xl border border-slate-200 max-h-52 bg-black"
                />
              )}
              {isImageAssetUrl(assignment.attachmentUrl) && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={assignment.attachmentUrl}
                  alt={assignment.attachmentName || "Assignment"}
                  className="w-full rounded-xl border border-slate-200 max-h-52 object-contain bg-slate-50"
                />
              )}
            </div>
          )}
        </div>

        {existingSubmission &&
          (existingSubmission.status === "reviewed" ||
            Boolean(existingSubmission.feedback)) && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div className="font-bold">
                Returned Grade: {existingSubmission.score || "Reviewed"}
              </div>
              {existingSubmission.feedback && (
                <div>{existingSubmission.feedback}</div>
              )}
            </div>
          )}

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
              <div className="border-2 border-dashed border-slate-200 hover:border-sky-400 rounded-2xl p-4 text-center cursor-pointer relative bg-slate-50/50 transition-colors">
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
              rows={3}
              value={reportNotes}
              onChange={(e) => onReportNotesChange(e.target.value)}
              placeholder={SUBMISSION_UPLOAD_CONFIG.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isSubmitting ||
                isUploading ||
                (!reportLink.trim() && !fileUrl && !reportNotes.trim())
              }
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white font-bold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {isSubmitting
                  ? SUBMISSION_UPLOAD_CONFIG.turningInLabel
                  : SUBMISSION_UPLOAD_CONFIG.turnInLabel}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
