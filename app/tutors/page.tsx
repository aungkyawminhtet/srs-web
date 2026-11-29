"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { TutorCard } from "@/components/shared/TutorCard";
import { ConsultationBanner } from "@/components/shared/ConsultationBanner";
import { Search, ArrowUpRight, GraduationCap } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useTutorsQuery, useSubjectsQuery } from "@/hooks/api";
import { TutorItem } from "@/lib/api/types";

export default function TutorsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedLanguage, setSelectedLanguage] = useState("all");

  // Strictly fetch live tutors from database (no hardcoded sample array)
  const { data: dbTutors, isLoading } = useTutorsQuery();
  const { data: dbSubjects } = useSubjectsQuery();

  const tutorsList: TutorItem[] = dbTutors ?? [];

  const subjectFilterOptions = useMemo(() => {
    const fromDbSubjects = (dbSubjects ?? [])
      .map((s) => s.name || s.title)
      .filter((n): n is string => Boolean(n));
    const fromTutors = tutorsList.flatMap((t) =>
      t.specialization?.length ? t.specialization : t.subject ? [t.subject] : []
    );
    return Array.from(new Set([...fromDbSubjects, ...fromTutors]));
  }, [dbSubjects, tutorsList]);

  const filteredTutors = tutorsList.filter((tutor) => {
    const tutorName = tutor.name || "";
    const tutorRole = tutor.title || tutor.role || "";
    const tutorBio = tutor.bio || "";
    const specs =
      tutor.specialization && tutor.specialization.length > 0
        ? tutor.specialization
        : tutor.subject
        ? [tutor.subject]
        : [];
    const langs = tutor.languages && tutor.languages.length > 0 ? tutor.languages : ["English"];

    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      tutorName.toLowerCase().includes(q) ||
      tutorRole.toLowerCase().includes(q) ||
      tutorBio.toLowerCase().includes(q) ||
      specs.some((s) => s.toLowerCase().includes(q));

    const matchesSubject =
      selectedSubject === "all" ||
      specs.some((s) => s.toLowerCase().includes(selectedSubject.toLowerCase())) ||
      tutorRole.toLowerCase().includes(selectedSubject.toLowerCase());

    const matchesLanguage =
      selectedLanguage === "all" ||
      langs.some((l) => l.toLowerCase() === selectedLanguage.toLowerCase());

    return matchesSearch && matchesSubject && matchesLanguage;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1">
        {/* Header Hero Section */}
        <section className="pt-12 pb-10 bg-[#FBFBFA] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-3 font-mono">
              Good learning starts with good people
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-4 font-display">
              Patient guides. Curious minds. Your team.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed mb-8">
              Find a tutor who makes room for questions, understands your child&apos;s goals and helps the next step feel possible.
            </p>

            {/* Search & Filter Bar */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name, subject, specialization or skill..."
                    className="w-full bg-white border border-slate-200 rounded-full pl-11 pr-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0A5C4C]/20 focus:border-[#0A5C4C] transition-all shadow-2xs"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <Select
                    value={selectedSubject}
                    onValueChange={(val) => val && setSelectedSubject(val)}
                  >
                    <SelectTrigger className="bg-white border-slate-200 rounded-full px-4 text-xs sm:text-sm font-medium text-slate-700 h-11">
                      <SelectValue placeholder="Subject: All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Subject: All</SelectItem>
                      {subjectFilterOptions.map((sub) => (
                        <SelectItem key={sub} value={sub}>
                          {sub}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedLanguage}
                    onValueChange={(val) => val && setSelectedLanguage(val)}
                  >
                    <SelectTrigger className="bg-white border-slate-200 rounded-full px-4 text-xs sm:text-sm font-medium text-slate-700 h-11">
                      <SelectValue placeholder="Language: Any" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Language: Any</SelectItem>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Chinese">Chinese</SelectItem>
                      <SelectItem value="Burmese">Burmese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 font-medium pt-1">
                <span>
                  {isLoading
                    ? "Loading verified tutors from database..."
                    : `${filteredTutors.length} verified tutor ${filteredTutors.length === 1 ? "profile" : "profiles"}`}
                </span>
                <Link
                  href="/consultation"
                  className="text-[#0A5C4C] font-bold hover:underline inline-flex items-center gap-1"
                >
                  <span>Request a custom tutor match</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Tutor Profile Cards Grid */}
        <section className="py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-200/90 p-0 shadow-xs"
                  >
                    <Skeleton className="aspect-[4/3] w-full" />
                    <div className="p-6 space-y-3">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-4 w-28" />
                      <div className="flex gap-2 pt-2">
                        <Skeleton className="h-6 w-20 rounded-lg" />
                        <Skeleton className="h-6 w-20 rounded-lg" />
                      </div>
                      <Skeleton className="h-12 w-full rounded-full mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredTutors.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs max-w-xl mx-auto space-y-4">
                <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  {tutorsList.length === 0
                    ? "No Tutors Published Yet"
                    : "No Tutors Match Your Search"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  {tutorsList.length === 0
                    ? "New tutors created in the Admin Dashboard will appear here automatically."
                    : "Try adjusting your search criteria or clear the filters."}
                </p>
                {(searchTerm || selectedSubject !== "all" || selectedLanguage !== "all") && (
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setSearchTerm("");
                        setSelectedSubject("all");
                        setSelectedLanguage("all");
                      }}
                      className="px-5 py-2.5 rounded-full bg-[#0A5C4C] text-white text-xs font-bold hover:bg-[#08483b] transition-all cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {filteredTutors.map((tutor) => (
                  <TutorCard key={tutor._id} tutor={tutor} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* What to expect */}
        <section className="py-14 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
              What to expect
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E2B] tracking-tight mb-8 font-display">
              A real person, right there with them.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#FBFBFA] rounded-2xl p-6 border border-slate-200/80">
                <h3 className="text-base font-bold text-slate-900 mb-2">Room to ask</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Questions are where learning begins. We slow down, revisit basics and make sure understanding sticks before moving forward.
                </p>
              </div>

              <div className="bg-[#FBFBFA] rounded-2xl p-6 border border-slate-200/80">
                <h3 className="text-base font-bold text-slate-900 mb-2">
                  Clear, regular updates
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Short, useful session notes after each meeting so parents stay informed without having to sit through every lesson.
                </p>
              </div>

              <div className="bg-[#FBFBFA] rounded-2xl p-6 border border-slate-200/80">
                <h3 className="text-base font-bold text-slate-900 mb-2">
                  Consistent support
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  The same tutor, week after week. Building rapport makes it easier to work through tough topics and celebrate real progress.
                </p>
              </div>
            </div>
          </div>
        </section>

        <ConsultationBanner
          eyebrow="READY TO MEET YOUR TUTOR?"
          title="Let's find the right match for your learner."
          subtitle="Tell us about your child's goals, grade level, and schedule. We'll introduce a tutor who fits their pace and learning style."
          buttonText="Schedule a free consultation"
          buttonHref="/consultation"
        />
      </main>

      <Footer />
    </div>
  );
}
