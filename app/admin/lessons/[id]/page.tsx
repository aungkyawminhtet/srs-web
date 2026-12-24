"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useSchedulesQuery } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { LessonDetailHeader } from "./(components)/LessonDetailHeader";
import { LessonInformationCard } from "./(components)/LessonInformationCard";

export default function AdminLessonDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: schedules, isLoading } = useSchedulesQuery();
  const lesson = useMemo(
    () => (schedules ?? []).find((s) => s._id === id) || null,
    [schedules, id],
  );

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-56 w-full rounded-3xl" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Lesson Not Found
        </h2>
        <Link
          href="/admin/lessons"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Lessons</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <LessonDetailHeader />

      <LessonInformationCard lesson={lesson} />
    </div>
  );
}
