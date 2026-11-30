"use client";

import { useEffect, useMemo, useState } from "react";
import { getStoredAuth } from "@/lib/api/client";
import {
  useProgramsQuery,
  useTutorsQuery,
  useSchedulesQuery,
  useAssignmentsQuery,
  useAllEnrollmentsQuery,
} from "@/hooks/api";

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

/**
 * Resolves ONLY the programs, schedules, assignments, and enrolled students
 * connected to the currently logged-in Instructor account.
 * New instructors with 0 connected programs start completely clean (empty arrays).
 */
export function useInstructorScope() {
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const auth = getStoredAuth();
    setAuthName(auth?.name || "");
    setAuthEmail((auth?.email || "").toLowerCase().trim());
    setAuthReady(true);
  }, []);

  const { data: dbPrograms, isLoading: programsLoading } = useProgramsQuery({ all: "true" });
  const { data: dbTutors, isLoading: tutorsLoading } = useTutorsQuery({ all: "true" });
  const { data: dbSchedules, isLoading: schedulesLoading } = useSchedulesQuery({ all: "true" });
  const { data: dbAssignments, isLoading: assignmentsLoading } = useAssignmentsQuery();
  const { data: dbEnrollments, isLoading: enrollmentsLoading } = useAllEnrollmentsQuery();

  const instructorProfile = useMemo(() => {
    if (!authReady) return undefined;
    return (dbTutors ?? []).find(
      (t) =>
        (authEmail && t.email?.toLowerCase().trim() === authEmail) ||
        (authName && t.name.toLowerCase().trim() === authName.toLowerCase().trim())
    );
  }, [dbTutors, authEmail, authName, authReady]);

  const myPrograms = useMemo(() => {
    if (!authReady) return [];
    const tutorProgIds = new Set(
      (instructorProfile?.programIds || []).map(extractId).filter(Boolean)
    );
    const tutorId = instructorProfile?._id || "";
    const lowerName = authName.toLowerCase().trim();

    return (dbPrograms ?? []).filter((p) => {
      if (tutorProgIds.has(p._id)) return true;
      if (tutorId && extractId(p.tutorId) === tutorId) return true;
      if (
        tutorId &&
        (p.instructorIds || []).some((iid) => extractId(iid) === tutorId)
      ) {
        return true;
      }
      if (lowerName && p.tutorName && p.tutorName.toLowerCase().trim() === lowerName) {
        return true;
      }
      return false;
    });
  }, [dbPrograms, instructorProfile, authName, authReady]);

  const myProgramIds = useMemo(
    () => new Set(myPrograms.map((p) => p._id)),
    [myPrograms]
  );
  const myProgramTitles = useMemo(
    () => new Set(myPrograms.map((p) => p.title.toLowerCase().trim())),
    [myPrograms]
  );

  const mySchedules = useMemo(() => {
    if (!authReady) return [];
    const tutorId = instructorProfile?._id || "";
    const lowerName = authName.toLowerCase().trim();

    return (dbSchedules ?? []).filter((s) => {
      const pid = extractId(s.programId);
      if (pid && myProgramIds.has(pid)) return true;
      if (s.courseTitle && myProgramTitles.has(s.courseTitle.toLowerCase().trim())) {
        return true;
      }
      if (tutorId && extractId(s.tutorId) === tutorId) return true;
      if (lowerName && s.tutorName && s.tutorName.toLowerCase().trim() === lowerName) {
        return true;
      }
      return false;
    });
  }, [dbSchedules, myProgramIds, myProgramTitles, instructorProfile, authName, authReady]);

  const myAssignments = useMemo(() => {
    if (!authReady) return [];
    const lowerName = authName.toLowerCase().trim();

    return (dbAssignments ?? []).filter((a) => {
      const cid = extractId(a.courseId || (a as any).programId);
      if (cid && myProgramIds.has(cid)) return true;
      const cTitle = (a.courseTitle || a.course || "").toLowerCase().trim();
      if (cTitle && myProgramTitles.has(cTitle)) return true;
      if (lowerName && a.advisorName && a.advisorName.toLowerCase().trim() === lowerName) {
        return true;
      }
      return false;
    });
  }, [dbAssignments, myProgramIds, myProgramTitles, authName, authReady]);

  const myEnrollments = useMemo(() => {
    if (!authReady) return [];
    const lowerName = authName.toLowerCase().trim();

    return (dbEnrollments ?? []).filter((e) => {
      if (e.status === "rejected") return false;
      const pid = extractId(e.programId);
      if (pid && myProgramIds.has(pid)) return true;
      if (e.programTitle && myProgramTitles.has(e.programTitle.toLowerCase().trim())) {
        return true;
      }
      if (lowerName && e.advisorName && e.advisorName.toLowerCase().trim() === lowerName) {
        return true;
      }
      return false;
    });
  }, [dbEnrollments, myProgramIds, myProgramTitles, authName, authReady]);

  return {
    authName: authName || "Instructor",
    authEmail,
    instructorProfile,
    myPrograms,
    mySchedules,
    myAssignments,
    myEnrollments,
    isLoading:
      !authReady ||
      programsLoading ||
      tutorsLoading ||
      schedulesLoading ||
      assignmentsLoading ||
      enrollmentsLoading,
  };
}
