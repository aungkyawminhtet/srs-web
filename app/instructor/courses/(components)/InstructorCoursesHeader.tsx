"use client";

import React from "react";
import { INSTRUCTOR_COURSES_HEADER } from "@/constants/instructor/courses";

interface InstructorCoursesHeaderProps {
  totalCourses: number;
}

export function InstructorCoursesHeader({
  totalCourses,
}: InstructorCoursesHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {INSTRUCTOR_COURSES_HEADER.title}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {INSTRUCTOR_COURSES_HEADER.subtitle}
        </p>
      </div>
      <span className="text-xs font-semibold text-slate-500">
        {totalCourses} {totalCourses === 1 ? "course" : "courses"}
      </span>
    </div>
  );
}
