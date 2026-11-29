"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { SubjectCard } from "@/components/shared/SubjectCard";
import { ConsultationBanner } from "@/components/shared/ConsultationBanner";
import { Check, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useSubjectsQuery } from "@/hooks/api";
import { SubjectItem } from "@/lib/api/types";

export default function SubjectsPage() {
  const [activeCategory, setActiveCategory] = useState("all");

  // Fetch live subjects managed from Admin Dashboard (no hardcoded default sample data)
  const { data: dbSubjects, isLoading } = useSubjectsQuery();

  const subjectsList: SubjectItem[] = (dbSubjects ?? []).filter(
    (s) => s.status !== "archived"
  );

  const categories = [
    { id: "all", label: "All subjects" },
    { id: "stem", label: "STEM & Science" },
    { id: "humanities", label: "Humanities & Writing" },
    { id: "technology", label: "Technology & Coding" },
    { id: "college prep", label: "College Prep & Testing" },
  ];

  const filteredSubjects = subjectsList.filter((subject) => {
    if (activeCategory === "all") return true;
    const cat = (subject.category || "").toLowerCase();
    const subName = (subject.name || subject.title || "").toLowerCase();

    if (activeCategory === "stem") {
      return cat.includes("stem") || subName.includes("math") || subName.includes("science");
    }
    if (activeCategory === "humanities") {
      return cat.includes("humanities") || cat.includes("language") || subName.includes("english") || subName.includes("writing");
    }
    if (activeCategory === "technology") {
      return cat.includes("tech") || subName.includes("computer") || subName.includes("code");
    }
    if (activeCategory === "college prep") {
      return cat.includes("college") || cat.includes("prep") || subName.includes("prep") || subName.includes("test");
    }
    return cat.includes(activeCategory);
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1">
        {/* Header Hero Section */}
        <section className="pt-12 pb-10 bg-[#FBFBFA] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-3 font-mono">
              Strong foundations. Bigger possibilities.
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
              Every subject. A new way in.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed mb-8">
              Sometimes a different explanation makes all the difference. Find live support that connects with how your child thinks, learns and grows.
            </p>

            {/* Filter Pills */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      activeCategory === cat.id
                        ? "bg-[#0B1E2B] text-white shadow-2xs"
                        : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-500 font-medium">
                {isLoading
                  ? "Loading academic subjects..."
                  : `${filteredSubjects.length} verified subject ${filteredSubjects.length === 1 ? "track" : "tracks"} • 1:1 online tutoring`}
              </div>
            </div>
          </div>
        </section>

        {/* Subjects Grid */}
        <section className="py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {isLoading ? (
              // Skeleton Loading State
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="bg-[#F2F8F6]/70 rounded-3xl p-7 sm:p-8 border border-[#CCE8E0] space-y-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <Skeleton className="h-6 w-48" />
                    </div>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <div className="space-y-2 pt-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                    <Skeleton className="h-6 w-32 pt-4" />
                  </div>
                ))}
              </div>
            ) : filteredSubjects.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs max-w-lg mx-auto space-y-4">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  {subjectsList.length === 0 ? "No Subjects Published Yet" : "No Subjects in this Category"}
                </h3>
                <p className="text-xs text-slate-500">
                  {subjectsList.length === 0
                    ? "New subjects created in the Admin Dashboard will appear here automatically."
                    : "Select \"All subjects\" above to view available academic disciplines."}
                </p>
                {activeCategory !== "all" && (
                  <div>
                    <button
                      onClick={() => setActiveCategory("all")}
                      className="px-4 py-2 rounded-full bg-[#0A5C4C] text-white text-xs font-bold hover:bg-[#08483b] transition-all cursor-pointer"
                    >
                      View All Subjects
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredSubjects.map((subject) => (
                  <SubjectCard key={subject._id || subject.code} subject={subject} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Start with what they know. Build from there. (Warm Butter Banner) */}
        <section className="py-12 bg-[#FEF6E9]/70 border-y border-[#F8E2C1]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              
              {/* Left Photo */}
              <div className="lg:col-span-5 relative">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden shadow-md border-4 border-white bg-slate-200">
                  <Image
                    src="https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=800&auto=format&fit=crop"
                    alt="Student with laptop smiling during live tutoring lesson"
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Right Content */}
              <div className="lg:col-span-7 flex flex-col items-start">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-2 font-mono">
                  A plan, not a guess
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
                  Start with what they know. <br />
                  Build from there.
                </h2>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-6">
                  Bring a school assignment, a recent challenge or simply a question. We&apos;ll help identify a useful starting point and connect the right skills across subjects.
                </p>

                <div className="space-y-3 mb-6 text-sm text-slate-800">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#0A5C4C]" />
                    <span>School-aligned support and enrichment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#0A5C4C]" />
                    <span>Shared materials and parent progress updates</span>
                  </div>
                </div>

                <div className="text-xs text-slate-500 italic">
                  Need support in more than one subject? Talk to us about a coordinated plan.
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Bottom Consultation Banner */}
        <ConsultationBanner
          eyebrow="THEIR NEXT CHAPTER STARTS WITH A CONVERSATION"
          title="Let's find your child's way forward."
          subtitle="A quick chat about where things feel sticky, what's going well and what kind of support feels right."
          buttonText="Schedule a free consultation"
          buttonHref="/consultation"
        />
      </main>

      <Footer />
    </div>
  );
}
