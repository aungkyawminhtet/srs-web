"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { SoftSkyGlow } from "@/components/shared/MotionPrimitives";
import { useProgramsQuery } from "@/hooks/api";
import type { ProgramItem } from "@/lib/api/types";
import type { ProgramGradeCategoryId } from "@/constants/programs";
import { ProgramsHeaderFilter } from "./(components)/ProgramsHeaderFilter";
import { ProgramsGrid } from "./(components)/ProgramsGrid";

const matchesGradeCategory = (
  gradeText: string,
  category: ProgramGradeCategoryId,
): boolean => {
  if (category === "all") return true;
  const g = gradeText.toLowerCase();
  if (g.includes("all")) return true;

  if (category === "elementary") {
    return (
      g.includes("elem") ||
      g.includes("k-") ||
      g.includes("k–") ||
      g.includes("4-6") ||
      /\b[1-5]\b/.test(g)
    );
  }
  if (category === "middle") {
    return (
      g.includes("middle") ||
      g.includes("4-6") ||
      g.includes("7-9") ||
      /\b[6-8]\b/.test(g)
    );
  }
  if (category === "high") {
    return (
      g.includes("high") ||
      g.includes("7-9") ||
      g.includes("10-12") ||
      g.includes("college") ||
      g.includes("ap") ||
      /\b(9|10|11|12)\b/.test(g)
    );
  }
  return true;
};

export default function ProgramsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<ProgramGradeCategoryId>("all");
  const [selectedFormat, setSelectedFormat] = useState("all");

  const { data: dbPrograms, isLoading } = useProgramsQuery();
  const programsList: ProgramItem[] = dbPrograms ?? [];

  const filteredPrograms = programsList.filter((program) => {
    const title = (program.title || "").toLowerCase();
    const desc = (program.description || "").toLowerCase();
    const subj = (program.subject || program.curriculum || "").toLowerCase();
    const q = searchTerm.toLowerCase();

    const matchesSearch =
      !q || title.includes(q) || desc.includes(q) || subj.includes(q);

    const gradeText = program.gradeLevel || program.level || "All Levels";
    const matchesCategory = matchesGradeCategory(gradeText, activeCategory);

    const fmt = (program.format || "One-to-one").toLowerCase();
    const matchesFormat =
      selectedFormat === "all" ||
      fmt.includes("both") ||
      (selectedFormat === "1:1" &&
        (fmt.includes("one-to-one") ||
          fmt.includes("1:1") ||
          fmt.includes("1-on-1"))) ||
      (selectedFormat === "group" && fmt.includes("group"));

    return matchesSearch && matchesCategory && matchesFormat;
  });

  const hasActiveFilters = Boolean(
    searchTerm || activeCategory !== "all" || selectedFormat !== "all",
  );

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/60 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="relative flex-1 overflow-hidden">
        <SoftSkyGlow />
        <ProgramsHeaderFilter
          searchTerm={searchTerm}
          activeCategory={activeCategory}
          selectedFormat={selectedFormat}
          filteredCount={filteredPrograms.length}
          isLoading={isLoading}
          onSearchChange={setSearchTerm}
          onCategoryChange={setActiveCategory}
          onFormatChange={setSelectedFormat}
        />

        <ProgramsGrid
          programs={filteredPrograms}
          totalProgramsCount={programsList.length}
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={() => {
            setSearchTerm("");
            setActiveCategory("all");
            setSelectedFormat("all");
          }}
        />
      </main>

      <Footer />
    </div>
  );
}
