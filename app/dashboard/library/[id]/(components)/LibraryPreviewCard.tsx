"use client";

import React from "react";
import { FileText, ExternalLink } from "lucide-react";
import { LIBRARY_DETAIL_LABELS } from "@/constants/dashboard/library";
import type { ExtendedLibraryItem } from "../../(components)/LibraryResourcesTable";

interface LibraryPreviewCardProps {
  item: ExtendedLibraryItem;
}

export function LibraryPreviewCard({ item }: LibraryPreviewCardProps) {
  const fileType = item.fileType || item.type || "document";
  const hasValidUrl = Boolean(item.fileUrl && item.fileUrl !== "#");

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-5">
      <h2 className="text-base font-bold text-[#0B1E2B] font-display">
        {LIBRARY_DETAIL_LABELS.previewHeading}
      </h2>

      {hasValidUrl && fileType === "video" ? (
        <video
          src={item.fileUrl}
          controls
          className="w-full rounded-2xl border border-slate-200 max-h-[460px] bg-black"
        />
      ) : hasValidUrl && fileType === "image" ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={item.fileUrl}
          alt={item.title}
          className="w-full rounded-2xl border border-slate-200 max-h-[480px] object-contain bg-slate-50"
        />
      ) : hasValidUrl && fileType === "pdf" ? (
        <iframe
          src={item.fileUrl}
          title={item.title}
          className="w-full h-[520px] rounded-2xl border border-slate-200 bg-slate-50"
        />
      ) : (
        <div className="p-10 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-slate-800">{item.title}</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Open or download this {fileType.toUpperCase()} resource to study
            with your enrolled course materials.
          </p>
          {hasValidUrl && (
            <a
              href={item.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold"
            >
              <span>Open Resource</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
