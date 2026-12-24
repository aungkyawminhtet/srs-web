"use client";

import React, { useMemo, useState } from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { SoftSkyGlow } from "@/components/shared/MotionPrimitives";
import { useSubjectsQuery, useTutorsQuery } from "@/hooks/api";
import type { TutorItem } from "@/lib/api/types";
import { TutorsHeroFilter } from "./(components)/TutorsHeroFilter";
import { TutorsGrid } from "./(components)/TutorsGrid";
import { TutorsExpectationsSection } from "./(components)/TutorsExpectationsSection";

export default function TutorsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedLanguage, setSelectedLanguage] = useState("all");

  // Strictly fetch live tutors from database (no hardcoded sample array)
  const { data: dbTutors, isLoading } = useTutorsQuery();
  const { data: dbSubjects } = useSubjectsQuery();

  const tutorsList: TutorItem[] = useMemo(() => dbTutors ?? [], [dbTutors]);

  const subjectFilterOptions = useMemo(() => {
    const fromDbSubjects = (dbSubjects ?? [])
      .map((s) => s.name || s.title)
      .filter((n): n is string => Boolean(n));
    const fromTutors = tutorsList.flatMap((t) =>
      t.specialization?.length
        ? t.specialization
        : t.subject
          ? [t.subject]
          : [],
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
    const langs = tutor.languages ?? [];

    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      tutorName.toLowerCase().includes(q) ||
      tutorRole.toLowerCase().includes(q) ||
      tutorBio.toLowerCase().includes(q) ||
      specs.some((s) => s.toLowerCase().includes(q));

    const matchesSubject =
      selectedSubject === "all" ||
      specs.some((s) =>
        s.toLowerCase().includes(selectedSubject.toLowerCase()),
      ) ||
      tutorRole.toLowerCase().includes(selectedSubject.toLowerCase());

    const matchesLanguage =
      selectedLanguage === "all" ||
      langs.some((l) => l.toLowerCase() === selectedLanguage.toLowerCase());

    return matchesSearch && matchesSubject && matchesLanguage;
  });

  const hasActiveFilters = Boolean(
    searchTerm || selectedSubject !== "all" || selectedLanguage !== "all",
  );

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/60 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="relative flex-1 overflow-hidden">
        <SoftSkyGlow />
        <TutorsHeroFilter
          searchTerm={searchTerm}
          selectedSubject={selectedSubject}
          selectedLanguage={selectedLanguage}
          subjectFilterOptions={subjectFilterOptions}
          filteredCount={filteredTutors.length}
          isLoading={isLoading}
          onSearchChange={setSearchTerm}
          onSubjectChange={setSelectedSubject}
          onLanguageChange={setSelectedLanguage}
        />

        <TutorsGrid
          tutors={filteredTutors}
          totalTutorsCount={tutorsList.length}
          hasActiveFilters={hasActiveFilters}
          isLoading={isLoading}
          onResetFilters={() => {
            setSearchTerm("");
            setSelectedSubject("all");
            setSelectedLanguage("all");
          }}
        />

        <TutorsExpectationsSection />
      </main>

      <Footer />
    </div>
  );
}
