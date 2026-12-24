"use client";

import React from "react";
import { BookOpen, Clock, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface NormalizedFamilyResourceDetail {
  id: string;
  title: string;
  slug: string;
  category: string;
  readTime: string;
  summary: string;
  content: string;
  imageUrl?: string;
  externalUrl?: string;
  isPublished: boolean;
  dateLabel: string;
}

interface ResourceInformationProps {
  resource: NormalizedFamilyResourceDetail;
}

export function ResourceInformation({ resource }: ResourceInformationProps) {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200 text-xs"
            >
              {resource.category}
            </Badge>
            {resource.readTime && (
              <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{resource.readTime}</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display mt-2">
            {resource.title}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Updated {resource.dateLabel}
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            resource.isPublished
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-xs px-3 py-1"
              : "bg-slate-100 text-slate-600 border-slate-200 text-xs px-3 py-1"
          }
        >
          {resource.isPublished ? "Published" : "Draft"}
        </Badge>
      </div>

      {resource.imageUrl && (
        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 max-h-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resource.imageUrl}
            alt={resource.title}
            className="w-full h-full max-h-80 object-cover"
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Category</span>
          </div>
          <div className="text-sm font-bold text-slate-900">
            {resource.category}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Slug</span>
          </div>
          <div className="text-sm font-mono font-bold text-slate-900 truncate">
            /{resource.slug}
          </div>
        </div>
      </div>

      {resource.summary && (
        <div className="p-4 rounded-2xl bg-[#EAF5F2]/50 border border-emerald-100 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C]">
            Overview
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {resource.summary}
          </p>
        </div>
      )}

      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Guide Content
        </div>
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
          {resource.content || "No body content provided."}
        </p>
      </div>
    </div>
  );
}
