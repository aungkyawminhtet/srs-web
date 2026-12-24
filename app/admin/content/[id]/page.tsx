"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useLibraryDetailQuery } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ContentDetailHeader } from "./(components)/Header";
import { ContentDetailCard } from "./(components)/ContentDetailCard";

export default function AdminContentDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: item, isLoading } = useLibraryDetailQuery(id);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Learning Resource Not Found
        </h2>
        <Link
          href="/admin/content"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Learning Content</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <ContentDetailHeader fileUrl={item.fileUrl} />
      <ContentDetailCard item={item} />
    </div>
  );
}
