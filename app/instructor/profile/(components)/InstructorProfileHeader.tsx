import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { INSTRUCTOR_PROFILE_COPY } from "@/constants/instructor/profile";

interface InstructorProfileHeaderProps {
  tutorId?: string;
}

export function InstructorProfileHeader({
  tutorId,
}: InstructorProfileHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {INSTRUCTOR_PROFILE_COPY.title}
      </h1>
      {tutorId && (
        <Link
          href={`/tutors/${tutorId}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-sky-700 transition-colors"
        >
          <span>{INSTRUCTOR_PROFILE_COPY.publicPageButtonLabel}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}
