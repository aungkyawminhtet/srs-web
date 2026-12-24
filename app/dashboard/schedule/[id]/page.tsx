"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useScheduleDetailQuery } from "@/hooks/api";
import { LESSON_DETAIL_LABELS } from "@/constants/dashboard/schedule";
import { LessonDetailHeader } from "./(components)/LessonDetailHeader";
import { LessonDetailInfo } from "./(components)/LessonDetailInfo";

export default function LessonDetailPage() {
  const params = useParams();
  const scheduleId = (params?.id as string) || "";

  const { data: lesson, isLoading } = useScheduleDetailQuery(scheduleId);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">
          {LESSON_DETAIL_LABELS.notFoundTitle}
        </h2>
        <p className="text-xs text-slate-500">
          {LESSON_DETAIL_LABELS.notFoundDescription}
        </p>
        <Link
          href={LESSON_DETAIL_LABELS.backHref}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{LESSON_DETAIL_LABELS.backLabel}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <LessonDetailHeader lesson={lesson} />
      <LessonDetailInfo lesson={lesson} />
    </div>
  );
}
