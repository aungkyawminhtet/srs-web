"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { TutorCard } from "@/components/shared/TutorCard";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";
import { useTutorsQuery } from "@/hooks/api";

export function TutorsSection() {
  const { data: dbTutors, isLoading } = useTutorsQuery();
  const featuredTutors = (dbTutors ?? []).slice(0, 3);

  return (
    <section id="tutors" className="py-16 md:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInUp className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block mb-2">
              Vetted Academic Mentors
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight font-display">
              Patient guides. Curious minds. Your team.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
              Connect with certified instructors who match your student&apos;s learning style, goals, and language.
            </p>
          </div>

          <Link
            href="/tutors"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 group transition-colors"
          >
            <span>Browse all tutors</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </FadeInUp>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl overflow-hidden border border-sky-100"
              >
                <Skeleton className="aspect-[4/3] w-full" />
                <div className="p-6 space-y-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-10 w-full rounded-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredTutors.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {featuredTutors.map((tutor) => (
              <StaggerItem key={tutor._id}>
                <TutorCard tutor={tutor} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="bg-white/90 rounded-3xl p-8 border border-sky-100 text-center">
            <GraduationCap className="w-7 h-7 text-sky-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">
              Tutor profiles added in the Admin Dashboard will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
