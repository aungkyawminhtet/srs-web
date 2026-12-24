"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, BookmarkCheck, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  LIBRARY_DETAIL_LABELS,
  LIBRARY_FILE_TYPE_BADGES,
} from "@/constants/dashboard/library";
import type { ExtendedLibraryItem } from "../../(components)/LibraryResourcesTable";

interface LibraryDetailHeaderProps {
  item: ExtendedLibraryItem;
  isTogglingSave: boolean;
  onToggleSave: () => void;
}

export function LibraryDetailHeader({
  item,
  isTogglingSave,
  onToggleSave,
}: LibraryDetailHeaderProps) {
  const fileType = item.fileType || item.type || "document";
  const isSaved = Boolean(item.isSaved || item.isSavedByUser);
  const badgeClass = LIBRARY_FILE_TYPE_BADGES[fileType] || "bg-slate-50";

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={LIBRARY_DETAIL_LABELS.backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0A5C4C] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{LIBRARY_DETAIL_LABELS.backLabel}</span>
        </Link>

        <Badge
          variant="outline"
          className={`uppercase font-mono text-[10px] ${badgeClass}`}
        >
          {fileType}
        </Badge>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            {item.title}
          </h1>
          <p className="text-xs text-slate-500">
            Course:{" "}
            <strong className="text-slate-800">
              {item.courseTitle || item.course || "General"}
            </strong>
            {" · "}Uploaded by{" "}
            <strong className="text-slate-800">
              {item.uploadedBy || "Advisor"}
            </strong>
            {item.fileSize ? ` · ${item.fileSize}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isTogglingSave}
            onClick={onToggleSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 text-xs font-bold text-slate-700 cursor-pointer transition-colors"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-amber-600 fill-amber-600" />
                <span>{LIBRARY_DETAIL_LABELS.savedLabel}</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4 text-slate-500" />
                <span>{LIBRARY_DETAIL_LABELS.saveLabel}</span>
              </>
            )}
          </button>

          {item.fileUrl && item.fileUrl !== "#" && (
            <a
              href={item.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{LIBRARY_DETAIL_LABELS.openExternalLabel}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
