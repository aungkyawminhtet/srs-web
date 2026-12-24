"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { Skeleton } from "@/components/ui/skeleton";
import { useProgramsQuery, useTutorDetailQuery } from "@/hooks/api";
import { TUTOR_DETAIL_LABELS } from "@/constants/tutors";
import { TutorProfileHero } from "./(components)/TutorProfileHero";
import { TutorExpertiseSchedule } from "./(components)/TutorExpertiseSchedule";

export default function TutorProfilePage() {
  const params = useParams();
  const id = (params?.id as string) || "";

  const { data: tutor, isLoading } = useTutorDetailQuery(id);
  const { data: allPrograms } = useProgramsQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <Skeleton className="aspect-square w-full rounded-3xl" />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-56 rounded-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20 px-4">
          <div className="bg-white rounded-3xl p-10 border border-slate-200/80 shadow-2xs text-center max-w-md space-y-4">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h1 className="text-2xl font-black text-[#0B1E2B] font-display">
              {TUTOR_DETAIL_LABELS.notFoundTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {TUTOR_DETAIL_LABELS.notFoundDescription}
            </p>
            <Link
              href={TUTOR_DETAIL_LABELS.tutorsHref}
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold px-5 py-2.5 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{TUTOR_DETAIL_LABELS.backButtonLabel}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const firstName = tutor.name.split(" ")[0];
  const roleLabel = tutor.title || tutor.role || "";
  const languages = tutor.languages ?? [];
  const specs =
    tutor.specialization && tutor.specialization.length > 0
      ? tutor.specialization
      : tutor.subject
        ? [tutor.subject]
        : [];
  const availabilitySlots = tutor.availability ?? [];
  const tutorImage = tutor.avatar || "";

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="bg-[#FBFBFA] border-b border-slate-200/80 pt-6 pb-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Link
                href={TUTOR_DETAIL_LABELS.tutorsHref}
                className="hover:text-[#0A5C4C] transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{TUTOR_DETAIL_LABELS.backToTutors}</span>
              </Link>
              <span>/</span>
              <span className="text-slate-800 font-bold">{tutor.name}</span>
            </nav>
          </div>
        </div>

        <TutorProfileHero
          tutor={tutor}
          firstName={firstName}
          roleLabel={roleLabel}
          languages={languages}
          tutorImage={tutorImage}
        />

        <TutorExpertiseSchedule
          tutor={tutor}
          firstName={firstName}
          specs={specs}
          availabilitySlots={availabilitySlots}
          allPrograms={allPrograms ?? []}
        />
      </main>

      <Footer />
    </div>
  );
}
