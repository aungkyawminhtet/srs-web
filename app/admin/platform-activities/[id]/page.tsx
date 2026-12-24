"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import {
  usePlatformPostDetailQuery,
  useUpdatePlatformPostMutation,
} from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  createDefaultPlatformPostForm,
  type PlatformPostFormState,
} from "@/constants/admin/platform-activities";
import { PlatformPostDetailHeader } from "./(components)/Header";
import { PostDetailCard } from "./(components)/PostDetailCard";

export default function AdminPlatformActivityDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: post, isLoading } = usePlatformPostDetailQuery(id);
  const updateMutation = useUpdatePlatformPostMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<PlatformPostFormState>(() =>
    createDefaultPlatformPostForm("activity")
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (post) {
      setFormState({
        title: post.title,
        category: post.category || "General",
        eventDate: post.eventDate || "",
        metricBadge: post.metricBadge || "",
        summary: post.summary || "",
        content: post.content || "",
        imageUrl: post.imageUrl || "",
        isPublished: post.isPublished,
      });
    }
  }, [post]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleTogglePublish = async () => {
    if (!post) return;
    await updateMutation.mutateAsync({
      id: post._id,
      payload: { isPublished: !post.isPublished },
    });
    showNotice(post.isPublished ? "Moved to Draft." : "Published live.");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !formState.title.trim()) return;
    await updateMutation.mutateAsync({
      id: post._id,
      payload: { ...formState, type: post.type },
    });
    setIsEditing(false);
    showNotice("Post updated.");
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Post Not Found
        </h2>
        <Link
          href="/admin/platform-activities"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Activities &amp; Contact</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <PlatformPostDetailHeader
        isPublished={post.isPublished}
        isEditing={isEditing}
        isSaving={updateMutation.isPending}
        onToggleEdit={() => setIsEditing((prev) => !prev)}
        onTogglePublish={handleTogglePublish}
      />

      <PostDetailCard
        post={post}
        isEditing={isEditing}
        formState={formState}
        onFormChange={setFormState}
        isSaving={updateMutation.isPending}
        onSubmit={handleSave}
      />
    </div>
  );
}
