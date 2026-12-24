"use client";

import React from "react";
import {
  BookOpen,
  Bookmark,
  Calendar,
  ExternalLink,
  FileText,
  HardDrive,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { LibraryItem } from "@/lib/api/types";
import { getContentFileTypeBadgeClass } from "@/constants/admin/content";

interface ContentDetailCardProps {
  item: LibraryItem;
}

export function ContentDetailCard({ item }: ContentDetailCardProps) {
  const hasValidUrl = Boolean(item.fileUrl && item.fileUrl !== "#");
  const savedCount = item.savedByStudents?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#EAF5F2] text-[#0A5C4C] font-mono text-xs font-bold">
                LIB-{item._id.slice(-6).toUpperCase()}
              </span>
              <Badge
                variant="outline"
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getContentFileTypeBadgeClass(
                  item.fileType
                )}`}
              >
                {item.fileType}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
              {item.title}
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Program / Course</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {item.courseTitle || "General Curriculum"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>File Size</span>
            </div>
            <div className="text-sm font-bold text-slate-900 font-mono">
              {item.fileSize || "—"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Student Bookmarks</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {savedCount} {savedCount === 1 ? "student" : "students"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Added Date</span>
            </div>
            <div className="text-sm font-bold text-slate-900">
              {item.createdAt
                ? new Date(item.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Preview Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
        <h2 className="text-base font-black text-[#0B1E2B] font-display">
          Resource Preview
        </h2>

        {hasValidUrl && item.fileType === "video" ? (
          <video
            src={item.fileUrl}
            controls
            className="w-full rounded-2xl border border-slate-200 max-h-[460px] bg-black"
          />
        ) : hasValidUrl && item.fileType === "image" ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={item.fileUrl}
            alt={item.title}
            className="w-full rounded-2xl border border-slate-200 max-h-[480px] object-contain bg-slate-50"
          />
        ) : hasValidUrl && item.fileType === "pdf" ? (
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
              Open this {item.fileType.toUpperCase()} curriculum resource in a
              new tab to inspect or download it.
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
    </div>
  );
}
