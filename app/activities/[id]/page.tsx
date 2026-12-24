"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { SoftSkyGlow } from "@/components/shared/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";
import {
  usePlatformPostDetailQuery,
  usePlatformPostsQuery,
} from "@/hooks/api";
import type { PlatformPostItem } from "@/lib/api/types";
import { ACTIVITIES_SECTION_LABELS } from "@/constants/activities";
import { ActivityDetailHeader } from "./(components)/ActivityDetailHeader";
import { ActivityDetailContent } from "./(components)/ActivityDetailContent";
import { RelatedActivitiesSection } from "./(components)/RelatedActivitiesSection";

export default function ActivityDetailPage() {
  const params = useParams();
  const id = (params?.id as string) || "";

  const { data: detailPost, isLoading: loadingDetail } =
    usePlatformPostDetailQuery(id);
  const { data: allPublishedPosts, isLoading: loadingList } =
    usePlatformPostsQuery({ published: true });

  const resolvedPost = useMemo(() => {
    if (detailPost) return detailPost;
    const list = allPublishedPosts ?? [];
    return (
      list.find(
        (p) =>
          p._id === id ||
          (p as PlatformPostItem & { slug?: string }).slug === id,
      ) ?? null
    );
  }, [detailPost, allPublishedPosts, id]);

  const relatedPosts = useMemo(() => {
    const list = (allPublishedPosts ?? []).filter(
      (p) => p.type === "activity" || p.type === "achievement",
    );
    if (!resolvedPost) return list.slice(0, 3);
    const sameType = list.filter(
      (p) => p._id !== resolvedPost._id && p.type === resolvedPost.type,
    );
    const otherType = list.filter(
      (p) => p._id !== resolvedPost._id && p.type !== resolvedPost.type,
    );
    return [...sameType, ...otherType].slice(0, 3);
  }, [allPublishedPosts, resolvedPost]);

  const isLoading = loadingDetail && !resolvedPost && loadingList;
  const detailLabels = ACTIVITIES_SECTION_LABELS.detail;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/70 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="relative flex-1 py-10 md:py-16 overflow-hidden">
        <SoftSkyGlow />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {isLoading || (loadingDetail && !resolvedPost) ? (
            <div className="space-y-6">
              <Skeleton className="h-5 w-48" />
              <div className="space-y-3">
                <Skeleton className="h-7 w-40 rounded-full" />
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-5 w-2/3" />
              </div>
              <Skeleton className="h-80 w-full rounded-3xl" />
              <Skeleton className="h-56 w-full rounded-3xl" />
            </div>
          ) : !resolvedPost ? (
            <div className="space-y-12 py-8">
              <div className="bg-white/95 dark:bg-[#111f2c] rounded-3xl p-10 border border-sky-100 dark:border-slate-700/70 shadow-sm text-center max-w-lg mx-auto space-y-4">
                <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
                <h1 className="text-2xl font-black text-slate-900 dark:text-white font-display">
                  {detailLabels.notFoundTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {detailLabels.notFoundDescription}
                </p>
                <Link
                  href={detailLabels.backHref}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{detailLabels.backLabel}</span>
                </Link>
              </div>

              <RelatedActivitiesSection posts={relatedPosts} />
            </div>
          ) : (
            <>
              <ActivityDetailHeader post={resolvedPost} />
              <ActivityDetailContent post={resolvedPost} />
              <RelatedActivitiesSection posts={relatedPosts} />
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
