"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useLibraryDetailQuery,
  useToggleSaveLibraryMutation,
} from "@/hooks/api";
import { LIBRARY_DETAIL_LABELS } from "@/constants/dashboard/library";
import type { ExtendedLibraryItem } from "../(components)/LibraryResourcesTable";
import { LibraryDetailHeader } from "./(components)/LibraryDetailHeader";
import { LibraryPreviewCard } from "./(components)/LibraryPreviewCard";

export default function LibraryResourceDetailPage() {
  const params = useParams();
  const resourceId = (params?.id as string) || "";

  const { data: item, isLoading } = useLibraryDetailQuery(resourceId);
  const toggleSaveMutation = useToggleSaveLibraryMutation();

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">
          {LIBRARY_DETAIL_LABELS.notFoundTitle}
        </h2>
        <p className="text-xs text-slate-500">
          {LIBRARY_DETAIL_LABELS.notFoundDescription}
        </p>
        <Link
          href={LIBRARY_DETAIL_LABELS.backHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{LIBRARY_DETAIL_LABELS.backLabel}</span>
        </Link>
      </div>
    );
  }

  const extendedItem: ExtendedLibraryItem = item;

  return (
    <div className="space-y-6 pb-12 font-sans">
      <LibraryDetailHeader
        item={extendedItem}
        isTogglingSave={toggleSaveMutation.isPending}
        onToggleSave={() => toggleSaveMutation.mutate(extendedItem._id)}
      />

      <LibraryPreviewCard item={extendedItem} />
    </div>
  );
}
