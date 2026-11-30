"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, AlertCircle, Mail, Phone, Star, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useTutorDetailQuery, useProgramsQuery } from "@/hooks/api";

export default function AdminTutorDetailPage() {
  const params = useParams();
  const tutorId = (params?.id as string) || "";
  const { data: tutor, isLoading } = useTutorDetailQuery(tutorId);
  const { data: dbPrograms } = useProgramsQuery({ all: "true" });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-20 h-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Tutor Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested tutor profile does not exist in the database.
        </p>
        <Link
          href="/admin/tutors"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tutors</span>
        </Link>
      </div>
    );
  }

  const specs =
    tutor.specialization && tutor.specialization.length > 0
      ? tutor.specialization
      : tutor.subject
      ? [tutor.subject]
      : [];

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/tutors"
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
            {tutor.name}
          </h1>
        </div>

        <Link
          href={`/tutors/${tutor._id}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-[#0A5C4C]"
        >
          <span>Public Profile</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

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
              <span>
                {tutor.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-sm font-bold text-[#0A5C4C]">
              {tutor.title || tutor.role || "Academic Mentor"}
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
                {(tutor.rating ?? 4.9).toFixed(1)} ({tutor.experienceYears ?? 5} yrs exp)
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

        {(() => {
          const explicitIds = new Set(
            (tutor.programIds || []).map((p: any) =>
              typeof p === "string" ? p : p?._id ? String(p._id) : ""
            )
          );
          const connectedProgs = (dbPrograms || []).filter(
            (p) =>
              explicitIds.has(p._id) ||
              p.tutorId === tutor._id ||
              (p.instructorIds || []).some(
                (iid: any) => (typeof iid === "string" ? iid : iid?._id) === tutor._id
              )
          );
          if (connectedProgs.length === 0) return null;
          return (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Connected Programs
              </div>
              <div className="flex flex-wrap gap-2">
                {connectedProgs.map((prog) => (
                  <Link
                    key={prog._id}
                    href={`/programs/${prog.slug || prog._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-[#0A5C4C] border border-slate-200 text-xs font-semibold transition-colors"
                  >
                    <span>{prog.title}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
