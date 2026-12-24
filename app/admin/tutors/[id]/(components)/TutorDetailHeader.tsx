"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

interface TutorDetailHeaderProps {
  tutorId: string;
  tutorName: string;
}

export function TutorDetailHeader({
  tutorId,
  tutorName,
}: TutorDetailHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/tutors"
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          {tutorName}
        </h1>
      </div>

      <Link
        href={`/tutors/${tutorId}`}
        target="_blank"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-[#0A5C4C]"
      >
        <span>Public Profile</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
