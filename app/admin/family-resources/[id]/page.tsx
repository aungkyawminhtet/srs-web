"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { usePlatformPostDetailQuery } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { FamilyResourceDetailHeader } from "./(components)/Header";
import {
  ResourceInformation,
  type NormalizedFamilyResourceDetail,
} from "./(components)/ResourceInformation";

export default function AdminFamilyResourceDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: apiPost, isLoading } = usePlatformPostDetailQuery(id);

  const normalized = useMemo<NormalizedFamilyResourceDetail | null>(() => {
    if (!apiPost) return null;
    return {
      id: apiPost._id,
      title: apiPost.title,
      slug: apiPost.slug,
      category: apiPost.category || "General",
      readTime: apiPost.metricBadge || "5 min read",
      summary: apiPost.summary || "",
      content: apiPost.content || "",
      imageUrl: apiPost.imageUrl,
      externalUrl: apiPost.externalUrl,
      isPublished: apiPost.isPublished,
      dateLabel: new Date(
        apiPost.updatedAt || apiPost.createdAt
      ).toLocaleDateString(),
    };
  }, [apiPost]);

  if (isLoading && !normalized) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!normalized) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Resource Not Found
        </h2>
        <Link
          href="/admin/family-resources"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Family Resources</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <FamilyResourceDetailHeader externalUrl={normalized.externalUrl} />
      <ResourceInformation resource={normalized} />
    </div>
  );
}
