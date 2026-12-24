"use client";

import React from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { SoftSkyGlow } from "@/components/shared/MotionPrimitives";
import { usePlatformPostsQuery, useSiteContactQuery } from "@/hooks/api";
import { ActivitiesHeader } from "./(components)/ActivitiesHeader";
import { ActivityPostsGrid } from "./(components)/ActivityPostsGrid";
import { AchievementPostsGrid } from "./(components)/AchievementPostsGrid";
import { ActivitiesContactSection } from "./(components)/ActivitiesContactSection";

export default function ActivitiesPage() {
  const { data: activities, isLoading: loadingActivities } =
    usePlatformPostsQuery({ type: "activity", published: true });
  const { data: achievements, isLoading: loadingAchievements } =
    usePlatformPostsQuery({ type: "achievement", published: true });
  const { data: contact, isLoading: loadingContact } = useSiteContactQuery();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/70 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="relative flex-1 py-12 md:py-16 overflow-hidden">
        <SoftSkyGlow />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <ActivitiesHeader />
          <ActivityPostsGrid
            posts={activities ?? []}
            isLoading={loadingActivities}
          />
          <AchievementPostsGrid
            posts={achievements ?? []}
            isLoading={loadingAchievements}
          />
          <ActivitiesContactSection
            contact={contact}
            isLoading={loadingContact}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
