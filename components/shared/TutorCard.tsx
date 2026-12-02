"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, GraduationCap, Star } from "lucide-react";

export interface UnifiedTutorDisplay {
  id: string;
  _id?: string;
  name: string;
  image?: string;
  avatar?: string;
  role?: string;
  title?: string;
  gradeRange?: string;
  rating?: number;
  sessionCount?: number;
  experienceYears?: number;
  education?: string;
  languages?: string[];
  subjects?: Array<{ id?: string; title: string }>;
  specialization?: string[];
}

export function TutorCard({ tutor }: { tutor: UnifiedTutorDisplay | any }) {
  const firstName = tutor.name ? tutor.name.split(" ")[0] : "Tutor";
  const tutorId = tutor.id || tutor._id;
  const tutorImage =
    tutor.avatar ||
    tutor.image ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";

  const ratingVal = typeof tutor.rating === "number" ? tutor.rating : 4.9;
  const countVal =
    tutor.sessionCount ||
    (tutor.experienceYears ? `${tutor.experienceYears}y exp` : "12+");
  const roleDisplay = tutor.title || tutor.role || "Academic Mentor";
  const educationDisplay = tutor.education || "Certified Academic Instructor";

  const subjectList: string[] =
    tutor.subjects && tutor.subjects.length > 0
      ? tutor.subjects.map((s: any) => (typeof s === "string" ? s : s.title))
      : tutor.specialization && tutor.specialization.length > 0
      ? tutor.specialization
      : tutor.subject
      ? String(tutor.subject)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const languagesList =
    tutor.languages && tutor.languages.length > 0
      ? tutor.languages.join(" & ")
      : "English";

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
      className="bg-white dark:bg-[#111f2c] rounded-3xl overflow-hidden border border-sky-100/90 dark:border-slate-700/70 shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300/80 transition-[border-color,box-shadow] duration-200 flex flex-col justify-between group h-full transform-gpu"
    >
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tutorImage}
            alt={tutor.name || "Tutor avatar"}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-semibold text-slate-700 shadow-xs">
            {tutor.gradeRange || "Grades 6–12"}
          </div>

          <div className="absolute top-3.5 right-3.5 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-bold text-slate-800 flex items-center gap-1 shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{ratingVal.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">({countVal})</span>
          </div>
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 mb-1.5">
            <GraduationCap className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="truncate">{educationDisplay}</span>
          </div>

          <h3 className="text-2xl font-bold text-slate-900 mb-1 group-hover:text-sky-600 transition-colors font-display">
            {tutor.name}
          </h3>

          <div className="text-xs font-semibold uppercase tracking-wider text-sky-600 mb-3">
            {roleDisplay} • {languagesList}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {subjectList.slice(0, 3).map((subName, sIdx) => (
              <span
                key={sIdx}
                className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-100"
              >
                {subName}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 pb-6 pt-2">
        <Link
          href={`/tutors/${tutorId}`}
          className="w-full py-3.5 rounded-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white text-sm font-bold transition-all flex items-center justify-center gap-2 group/btn shadow-sm hover:shadow-md hover:shadow-sky-500/20"
        >
          <span>Meet {firstName}</span>
          <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}
export default TutorCard;
