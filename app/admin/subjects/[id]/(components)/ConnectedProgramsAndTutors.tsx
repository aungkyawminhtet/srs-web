"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  DollarSign,
  ExternalLink,
  GraduationCap,
  Layers,
  Mail,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProgramItem, TutorItem } from "@/lib/api/types";

interface ConnectedProgramsAndTutorsProps {
  connectedPrograms: ProgramItem[];
  connectedTutors: TutorItem[];
}

export function ConnectedProgramsAndTutors({
  connectedPrograms,
  connectedTutors,
}: ConnectedProgramsAndTutorsProps) {
  const [activeTab, setActiveTab] = useState<"programs" | "tutors">("programs");

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 sm:px-6 pt-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("programs")}
          className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "programs"
              ? "border-[#0A5C4C] text-[#0A5C4C]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Connected Programs ({connectedPrograms.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("tutors")}
          className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "tutors"
              ? "border-[#0A5C4C] text-[#0A5C4C]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Connected Tutors ({connectedTutors.length})</span>
        </button>
      </div>

      <div className="p-5 sm:p-6">
        {activeTab === "programs" && (
          <div>
            {connectedPrograms.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <BookOpen className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No programs connected to this subject yet. Click &quot;Edit
                Subject&quot; above to link programs.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {connectedPrograms.map((prog) => {
                  const statusLabel =
                    prog.status === "draft"
                      ? "Draft"
                      : prog.status === "archived" || prog.isActive === false
                        ? "Archived"
                        : "Published";
                  const priceText =
                    prog.priceText ||
                    (prog.tuitionFee
                      ? `$${prog.tuitionFee}/month`
                      : prog.price
                        ? `$${prog.price}/month`
                        : "—");

                  return (
                    <div
                      key={prog._id}
                      className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/admin/programs/${prog._id}`}
                            className="font-bold text-sm text-slate-900 hover:text-[#0A5C4C] transition-colors"
                          >
                            {prog.title}
                          </Link>
                          <Badge
                            variant="outline"
                            className={
                              statusLabel === "Published"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold shrink-0"
                                : "bg-amber-50 text-amber-800 border-amber-200 text-[10px] font-bold shrink-0"
                            }
                          >
                            {statusLabel}
                          </Badge>
                        </div>

                        {prog.description && (
                          <p className="text-xs text-slate-500 line-clamp-2">
                            {prog.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Layers className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {prog.gradeLevel || prog.level || "All Levels"}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>{priceText}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/programs/${prog._id}`}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-[#0A5C4C] font-bold transition-colors"
                          >
                            Admin Detail
                          </Link>
                          <Link
                            href={`/programs/${prog._id}`}
                            target="_blank"
                            className="p-1 text-slate-400 hover:text-[#0A5C4C]"
                            title="Open public program page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "tutors" && (
          <div>
            {connectedTutors.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <GraduationCap className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No tutors or instructors connected to this subject yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {connectedTutors.map((tutor) => (
                  <div
                    key={tutor._id}
                    className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#EAF5F2] text-[#0A5C4C] font-bold text-sm flex items-center justify-center shrink-0">
                        {tutor.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={tutor.avatar}
                            alt={tutor.name}
                            className="w-full h-full object-cover object-top"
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
                        <div className="text-xs text-[#0A5C4C] font-semibold truncate">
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
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-[#0A5C4C] text-xs font-bold shrink-0 transition-colors"
                    >
                      Profile
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
