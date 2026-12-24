"use client";

import React from "react";
import { useSession } from "next-auth/react";
import {
  useStudentsQuery,
  useTutorsQuery,
  useProgramsQuery,
  useSubjectsQuery,
  useAllEnrollmentsQuery,
  useProfileQuery,
  useStaffQuery,
} from "@/hooks/api";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { canAccessAdminPath, isAdminWorkspaceRole } from "@/lib/permissions";
import { OverviewHeader } from "./(components)/OverviewHeader";
import { OverviewKpiCards } from "./(components)/OverviewKpiCards";
import { RecentEnrollmentsSection } from "./(components)/RecentEnrollmentsSection";

export default function AdminOverviewPage() {
  const { data: nextAuthSession } = useSession();
  const stored = typeof window !== "undefined" ? getStoredAuth() : null;
  const { data: profile } = useProfileQuery(
    typeof window !== "undefined" ? Boolean(getAuthToken()) : false,
  );
  const activeRole =
    [profile?.role, stored?.role, nextAuthSession?.user?.role].find((r) =>
      isAdminWorkspaceRole(r),
    ) || "admin";
  const canReadStudents = canAccessAdminPath(activeRole, "/admin/students");
  const canManageRoles = canAccessAdminPath(activeRole, "/admin/roles");

  const { data: students, isLoading: studentsLoading } = useStudentsQuery();
  const { data: tutors, isLoading: tutorsLoading } = useTutorsQuery({
    all: "true",
  });
  const { data: programs, isLoading: programsLoading } = useProgramsQuery({
    all: "true",
  });
  const { data: subjects, isLoading: subjectsLoading } = useSubjectsQuery();
  const { data: enrollments, isLoading: enrollmentsLoading } =
    useAllEnrollmentsQuery({ summary: "true" });
  useStaffQuery(canManageRoles);

  const metrics = {
    students: { value: students?.length ?? 0, loading: studentsLoading },
    tutors: { value: tutors?.length ?? 0, loading: tutorsLoading },
    programs: { value: programs?.length ?? 0, loading: programsLoading },
    subjects: { value: subjects?.length ?? 0, loading: subjectsLoading },
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <OverviewHeader
        activeRole={activeRole}
        canReadStudents={canReadStudents}
      />

      <OverviewKpiCards
        activeRole={activeRole}
        canReadStudents={canReadStudents}
        metrics={metrics}
      />

      <RecentEnrollmentsSection
        activeRole={activeRole}
        enrollments={enrollments ?? []}
        isLoading={enrollmentsLoading}
      />
    </div>
  );
}
