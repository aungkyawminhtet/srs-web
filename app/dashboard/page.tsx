"use client";

import React from "react";
import {
  useMyEnrollmentsQuery,
  useWeeklyScheduleQuery,
  useMyAssignmentsQuery,
} from "@/hooks/api";
import { WelcomeBanner } from "./(components)/WelcomeBanner";
import { OverviewStatsCards } from "./(components)/OverviewStatsCards";
import { ActiveCoursesCard } from "./(components)/ActiveCoursesCard";
import { OverviewAssignmentsCard } from "./(components)/OverviewAssignmentsCard";
import { UpcomingScheduleCard } from "./(components)/UpcomingScheduleCard";

export default function StudentDashboardPage() {
  const { data: enrollments, isLoading: enrollmentsLoading } =
    useMyEnrollmentsQuery();
  const { data: schedules, isLoading: schedulesLoading } =
    useWeeklyScheduleQuery();
  const { data: assignments, isLoading: assignmentsLoading } =
    useMyAssignmentsQuery();

  const enrolledList = enrollments ?? [];
  const scheduleList = schedules ?? [];
  const assignmentList = assignments ?? [];

  const pendingAssignments = assignmentList.filter(
    (a) =>
      a.status === "assigned" ||
      a.status === "pending" ||
      a.status === "missing" ||
      a.status === "late"
  );
  const completedAssignments = assignmentList.filter(
    (a) =>
      a.status === "done" ||
      a.status === "submitted" ||
      a.status === "graded"
  );

  return (
    <div className="space-y-6 pb-12 font-sans">
      <WelcomeBanner />

      <OverviewStatsCards
        counts={{
          courses: enrolledList.length,
          schedules: scheduleList.length,
          pendingAssignments: pendingAssignments.length,
          completedWork: completedAssignments.length,
        }}
        loading={{
          courses: enrollmentsLoading,
          schedules: schedulesLoading,
          pendingAssignments: assignmentsLoading,
          completedWork: assignmentsLoading,
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ActiveCoursesCard
          enrollments={enrolledList}
          isLoading={enrollmentsLoading}
        />
        <OverviewAssignmentsCard
          assignments={assignmentList}
          isLoading={assignmentsLoading}
        />
        <UpcomingScheduleCard
          schedules={scheduleList}
          isLoading={schedulesLoading}
        />
      </div>
    </div>
  );
}
