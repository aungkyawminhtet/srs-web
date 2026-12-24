"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Mail, Phone, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProgramItem, TutorItem } from "@/lib/api/types";
import { TUTOR_DEFAULTS } from "@/constants/admin/tutors";

interface TutorInformationCardProps {
  tutor: TutorItem;
  specs: string[];
  connectedPrograms: ProgramItem[];
}

export function TutorInformationCard({
  tutor,
  specs,
  connectedPrograms,
}: TutorInformationCardProps) {
  const initials = tutor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-20 h-20 rounded-full overflow-hidden bg-[#EAF5F2] text-[#0A5C4C] font-bold text-xl flex items-center justify-center shrink-0 border-2 border-slate-100">
          {tutor.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tutor.avatar}
              alt={tutor.name}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="text-sm font-bold text-[#0A5C4C]">
            {tutor.title || tutor.role || TUTOR_DEFAULTS.fallbackMentorLabel}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            {tutor.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {tutor.email}
              </span>
            )}
            {tutor.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {tutor.phone}
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-bold text-amber-600">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {(tutor.rating ?? TUTOR_DEFAULTS.fallbackRating).toFixed(1)} (
              {tutor.experienceYears ?? TUTOR_DEFAULTS.fallbackExperienceYears}{" "}
              yrs exp)
            </span>
          </div>
        </div>
      </div>

      {tutor.bio && (
        <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
          {tutor.bio}
        </p>
      )}

      {specs.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Connected Subjects
          </div>
          <div className="flex flex-wrap gap-2">
            {specs.map((s, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="bg-emerald-50 text-emerald-800 border-emerald-200 px-3 py-1 text-xs font-semibold"
              >
                {s}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {connectedPrograms.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Connected Programs
          </div>
          <div className="flex flex-wrap gap-2">
            {connectedPrograms.map((prog) => (
              <Link
                key={prog._id}
                href={`/programs/${prog._id}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-[#0A5C4C] border border-slate-200 text-xs font-semibold transition-colors"
              >
                <span>{prog.title}</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
