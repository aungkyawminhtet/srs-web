import React from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { ConsultationBanner } from "@/components/shared/ConsultationBanner";
import {
  COLLEGE_PATHWAY_METADATA,
  COLLEGE_PATHWAY_ROADMAP_FALLBACK,
} from "@/constants/college-pathway";
import { CollegePathwayHero } from "./(components)/CollegePathwayHero";
import { CollegeRoadmapGrid } from "./(components)/CollegeRoadmapGrid";
import { CollegeAdvisoryPillars } from "./(components)/CollegeAdvisoryPillars";

export const metadata = {
  title: COLLEGE_PATHWAY_METADATA.title,
  description: COLLEGE_PATHWAY_METADATA.description,
};

export default function CollegePathwayPage() {
  const roadmap = COLLEGE_PATHWAY_ROADMAP_FALLBACK;

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col font-sans text-slate-800">
      <Navbar />

      <main className="flex-1">
        <CollegePathwayHero />
        <CollegeRoadmapGrid roadmap={roadmap} />
        <CollegeAdvisoryPillars />
        <ConsultationBanner />
      </main>

      <Footer />
    </div>
  );
}
