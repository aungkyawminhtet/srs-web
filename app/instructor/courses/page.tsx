"use client";

import React, { useState, useMemo } from "react";
import { useInstructorScope } from "@/hooks/useInstructorScope";
import { InstructorCoursesHeader } from "./(components)/InstructorCoursesHeader";
import { InstructorCoursesTable } from "./(components)/InstructorCoursesTable";

export default function InstructorCoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const { myPrograms, myEnrollments, isLoading } = useInstructorScope();

  const subjectOptions = useMemo(() => {
    const subs = myPrograms
      .map((p) => p.subject || p.curriculum)
      .filter((s): s is string => Boolean(s));
    return Array.from(new Set(subs));
  }, [myPrograms]);

  const filtered = useMemo(() => {
    return myPrograms.filter((p) => {
      const subj = p.subject || p.curriculum || "General";
      if (subjectFilter !== "all" && subj !== subjectFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          subj.toLowerCase().includes(q) ||
          (p.gradeLevel || p.level || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myPrograms, subjectFilter, searchQuery]);

  return (
    <div className="space-y-6 pb-12 font-sans">
      <InstructorCoursesHeader totalCourses={myPrograms.length} />

      <InstructorCoursesTable
        programs={filtered}
        enrollments={myEnrollments}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        subjectFilter={subjectFilter}
        onSubjectFilterChange={setSubjectFilter}
        subjectOptions={subjectOptions}
      />
    </div>
  );
}
