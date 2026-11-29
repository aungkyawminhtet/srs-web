"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { TutorCard } from "@/components/shared/TutorCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useTutorsQuery } from "@/hooks/api";

export function TutorsSection() {
  const { data: dbTutors, isLoading } = useTutorsQuery();
  const featuredTutors = (dbTutors ?? []).slice(0, 3);

  return (
    <section id="tutors" className="py-14 md:py-20 bg-[#FBFBFA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
              Our Network of Vetted Mentors
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight font-display">
              Patient guides. Curious minds. Your team.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 mt-2 max-w-2xl">
              Find a tutor who connects with your child&apos;s learning style, passions, and language.
            </p>
          </div>

          <Link
            href="/tutors"
            className="hidden md:inline-flex items-center gap-1.5 text-sm font-bold text-[#0A5C4C] hover:text-[#08483b] group transition-colors mt-4 md:mt-0"
          >
            <span>Browse all certified tutors</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Live Tutor Profile Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200/90"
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {featuredTutors.map((tutor) => (
              <TutorCard key={tutor._id} tutor={tutor} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 text-center">
            <GraduationCap className="w-7 h-7 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">
              Tutor profiles added in the Admin Dashboard will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
