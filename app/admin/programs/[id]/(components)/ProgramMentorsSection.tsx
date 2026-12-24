"use client";

import React from "react";
import Link from "next/link";
import { GraduationCap, Mail, Star } from "lucide-react";
import type { TutorItem } from "@/lib/api/types";

interface ProgramMentorsSectionProps {
  mentors: TutorItem[];
}

export function ProgramMentorsSection({ mentors }: ProgramMentorsSectionProps) {
  if (mentors.length === 0) {
    return (
      <div className="py-12 text-center text-slate-400 text-xs">
        <GraduationCap className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        No mentors connected to this program yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {mentors.map((tutor) => (
        <div
          key={tutor._id}
          className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-sky-100 text-sky-700 font-bold text-sm flex items-center justify-center shrink-0">
              {tutor.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tutor.avatar}
                  alt={tutor.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                tutor.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 truncate">
                {tutor.name}
              </div>
              <div className="text-xs text-sky-700 font-semibold truncate">
                {tutor.title || tutor.role || "Academic Mentor"}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                {tutor.email && (
                  <span className="inline-flex items-center gap-1 truncate">
                    <Mail className="w-3 h-3 text-slate-400" />
                    {tutor.email}
                  </span>
                )}
                <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {(tutor.rating ?? 4.9).toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          <Link
            href={`/admin/tutors/${tutor._id}`}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-slate-700 hover:text-sky-700 text-xs font-bold shrink-0 transition-colors"
          >
            Profile
          </Link>
        </div>
      ))}
    </div>
  );
}
