"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { SoftSkyGlow } from "@/components/shared/MotionPrimitives";
import { useSubjectsQuery } from "@/hooks/api";
import type { SubjectItem } from "@/lib/api/types";
import { SubjectsHeroFilter } from "./(components)/SubjectsHeroFilter";
import { SubjectsGrid } from "./(components)/SubjectsGrid";
import { SubjectsStartingPointBanner } from "./(components)/SubjectsStartingPointBanner";

export default function SubjectsPage() {
  const [activeCategory, setActiveCategory] = useState("all");

  // Fetch live subjects managed from Admin Dashboard (no hardcoded default sample data)
  const { data: dbSubjects, isLoading } = useSubjectsQuery();

  const subjectsList: SubjectItem[] = (dbSubjects ?? []).filter(
    (s) => s.status !== "archived",
  );

  const filteredSubjects = subjectsList.filter((subject) => {
    if (activeCategory === "all") return true;
    const cat = (subject.category || "").toLowerCase();
    const subName = (subject.name || subject.title || "").toLowerCase();

    if (activeCategory === "stem") {
      return (
        cat.includes("stem") ||
        subName.includes("math") ||
        subName.includes("science")
      );
    }
    if (activeCategory === "humanities") {
      return (
        cat.includes("humanities") ||
        cat.includes("language") ||
        subName.includes("english") ||
        subName.includes("writing")
      );
    }
    if (activeCategory === "technology") {
      return (
        cat.includes("tech") ||
        subName.includes("computer") ||
        subName.includes("code")
      );
    }
    if (activeCategory === "college prep") {
      return (
        cat.includes("college") ||
        cat.includes("prep") ||
        subName.includes("prep") ||
        subName.includes("test")
      );
    }
    return cat.includes(activeCategory);
  });

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/60 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="relative flex-1 overflow-hidden">
        <SoftSkyGlow />
        <SubjectsHeroFilter
          activeCategory={activeCategory}
          filteredCount={filteredSubjects.length}
          isLoading={isLoading}
          onCategoryChange={setActiveCategory}
        />

        <SubjectsGrid
          subjects={filteredSubjects}
          totalSubjectsCount={subjectsList.length}
          activeCategory={activeCategory}
          isLoading={isLoading}
          onResetCategory={() => setActiveCategory("all")}
        />

        <SubjectsStartingPointBanner />
      </main>

      <Footer />
    </div>
  );
}
