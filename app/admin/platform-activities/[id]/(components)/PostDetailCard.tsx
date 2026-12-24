"use client";

import React from "react";
import { Calendar, Loader2, Tag, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { PlatformPostItem } from "@/lib/api/types";
import {
  ACHIEVEMENT_CATEGORIES,
  ACTIVITY_CATEGORIES,
  type PlatformPostFormState,
} from "@/constants/admin/platform-activities";

interface PostDetailCardProps {
  post: PlatformPostItem;
  isEditing: boolean;
  formState: PlatformPostFormState;
  onFormChange: (next: PlatformPostFormState) => void;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function PostDetailCard({
  post,
  isEditing,
  formState,
  onFormChange,
  isSaving,
  onSubmit,
}: PostDetailCardProps) {
  const categoryOptions = (
    post.type === "achievement" ? ACHIEVEMENT_CATEGORIES : ACTIVITY_CATEGORIES
  ).map((c) => ({ value: c, label: c }));

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="bg-slate-100 text-slate-700 border-slate-200 capitalize text-xs"
            >
              {post.type}
            </Badge>
            <Badge
              variant="outline"
              className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200 text-xs"
            >
              {post.category}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display mt-2">
            {post.title}
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Slug: /{post.slug}
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            post.isPublished
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-xs px-3 py-1"
              : "bg-slate-100 text-slate-600 border-slate-200 text-xs px-3 py-1"
          }
        >
          {post.isPublished ? "Published" : "Draft"}
        </Badge>
      </div>

      {isEditing ? (
        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={formState.title}
                onChange={(e) =>
                  onFormChange({ ...formState, title: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Category
              </label>
              <FormSelect
                value={formState.category}
                onChange={(val) =>
                  onFormChange({ ...formState, category: val })
                }
                options={categoryOptions}
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Event Date
              </label>
              <input
                type="date"
                value={formState.eventDate}
                onChange={(e) =>
                  onFormChange({ ...formState, eventDate: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Metric / Award Badge
              </label>
              <input
                type="text"
                value={formState.metricBadge}
                onChange={(e) =>
                  onFormChange({ ...formState, metricBadge: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Cover Image URL
              </label>
              <input
                type="text"
                value={formState.imageUrl}
                onChange={(e) =>
                  onFormChange({ ...formState, imageUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                Short Summary
              </label>
              <input
                type="text"
                value={formState.summary}
                onChange={(e) =>
                  onFormChange({ ...formState, summary: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                Full Content
              </label>
              <textarea
                rows={5}
                value={formState.content}
                onChange={(e) =>
                  onFormChange({ ...formState, content: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Post</span>
            </button>
          </div>
        </form>
      ) : (
        <>
          {post.imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 max-h-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.imageUrl}
                alt={post.title}
                className="w-full h-full max-h-80 object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Category</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {post.category || "General"}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Event Date</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {post.eventDate ||
                  new Date(post.createdAt).toLocaleDateString()}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Highlight / Badge</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {post.metricBadge || "—"}
              </div>
            </div>
          </div>

          {post.summary && (
            <div className="p-4 rounded-2xl bg-[#EAF5F2]/50 border border-emerald-100 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C]">
                Summary
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {post.summary}
              </p>
            </div>
          )}

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Full Content
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {post.content || "No detailed content provided."}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
