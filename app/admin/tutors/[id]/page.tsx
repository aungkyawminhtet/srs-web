"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useProgramsQuery, useTutorDetailQuery } from "@/hooks/api";
import { TutorDetailHeader } from "./(components)/TutorDetailHeader";
import { TutorInformationCard } from "./(components)/TutorInformationCard";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val !== null && "_id" in val) {
    return String((val as { _id: unknown })._id);
  }
  return "";
};

export default function AdminTutorDetailPage() {
  const params = useParams();
  const tutorId = (params?.id as string) || "";
  const { data: tutor, isLoading } = useTutorDetailQuery(tutorId);
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });

  const connectedPrograms = useMemo(() => {
    if (!tutor) return [];
    const explicitIds = new Set(
      (tutor.programIds || []).map(extractId).filter(Boolean),
    );
    return (dbPrograms || []).filter(
      (p) =>
        explicitIds.has(p._id) ||
        extractId(p.tutorId) === tutor._id ||
        (p.instructorIds || []).some((iid) => extractId(iid) === tutor._id),
    );
  }, [tutor, dbPrograms]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Tutor Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested tutor profile does not exist in the database.
        </p>
        <Link
          href="/admin/tutors"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tutors</span>
        </Link>
      </div>
    );
  }

  const specs =
    tutor.specialization && tutor.specialization.length > 0
      ? tutor.specialization
      : tutor.subject
        ? [tutor.subject]
        : [];

  return (
    <div className="space-y-6 pb-12 font-sans">
      <TutorDetailHeader tutorId={tutor._id} tutorName={tutor.name} />

      <TutorInformationCard
        tutor={tutor}
        specs={specs}
        connectedPrograms={connectedPrograms}
      />
    </div>
  );
}
