"use client";

import React from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import {
  useProgramsQuery,
  useTutorsQuery,
  useSiteContactQuery,
} from "@/hooks/api";
import { AboutHero } from "./(components)/AboutHero";
import { AboutPillars } from "./(components)/AboutPillars";
import { AboutJourney } from "./(components)/AboutJourney";
import { AboutContactBanner } from "./(components)/AboutContactBanner";

export default function AboutUsPage() {
  const { data: programs } = useProgramsQuery();
  const { data: tutors } = useTutorsQuery();
  const { data: contact } = useSiteContactQuery();

  const programCount = (programs ?? []).length;
  const tutorCount = (tutors ?? []).length;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/70 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="flex-1">
        <AboutHero programCount={programCount} tutorCount={tutorCount} />
        <AboutPillars />
        <AboutJourney />
        <AboutContactBanner contact={contact} />
      </main>

      <Footer />
    </div>
  );
}
