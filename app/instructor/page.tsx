"use client";

import React from "react";
import { useInstructorScope } from "@/hooks/useInstructorScope";
import { InstructorOverviewHeader } from "./(components)/InstructorOverviewHeader";
import { InstructorKpiCards } from "./(components)/InstructorKpiCards";
import { InstructorScheduledClassesCard } from "./(components)/InstructorScheduledClassesCard";
import { InstructorRecentAssignmentsCard } from "./(components)/InstructorRecentAssignmentsCard";

export default function InstructorDashboardPage() {
  const { myPrograms, mySchedules, myAssignments, myEnrollments, isLoading } =
    useInstructorScope();

  const uniqueStudentsCount = new Set(
    myEnrollments.map((e) =>
      (e.studentEmail || String(e.studentId || "")).toLowerCase()
    )
  ).size;

  return (
    <div className="space-y-6 pb-12 font-sans">
      <InstructorOverviewHeader />

      <InstructorKpiCards
        values={{
          courses: myPrograms.length,
          students: uniqueStudentsCount,
          schedules: mySchedules.length,
          assignments: myAssignments.length,
        }}
        isLoading={isLoading}
        hasPrograms={myPrograms.length > 0}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InstructorScheduledClassesCard
          schedules={mySchedules}
          isLoading={isLoading}
        />

        <InstructorRecentAssignmentsCard
          assignments={myAssignments}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
