"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { ConsultationBanner } from "@/components/shared/ConsultationBanner";
import { Skeleton } from "@/components/ui/skeleton";
import { useTutorDetailQuery, useProgramsQuery } from "@/hooks/api";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  Star,
  AlertCircle,
} from "lucide-react";

export default function TutorProfilePage() {
  const params = useParams();
  const id = (params?.id as string) || "";

  const { data: tutor, isLoading } = useTutorDetailQuery(id);
  const { data: allPrograms } = useProgramsQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <Skeleton className="aspect-square w-full rounded-3xl" />
            </div>
            <div className="lg:col-span-8 space-y-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-56 rounded-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20 px-4">
          <div className="bg-white rounded-3xl p-10 border border-slate-200/80 shadow-2xs text-center max-w-md space-y-4">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h1 className="text-2xl font-black text-[#0B1E2B] font-display">
              Tutor Not Found
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              This tutor profile does not exist or has been removed.
            </p>
            <Link
              href="/tutors"
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold px-5 py-2.5 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to all tutors</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const firstName = tutor.name.split(" ")[0];
  const roleLabel = tutor.title || tutor.role || "Academic Mentor";
  const languages =
    tutor.languages && tutor.languages.length > 0 ? tutor.languages : ["English"];
  const specs =
    tutor.specialization && tutor.specialization.length > 0
      ? tutor.specialization
      : tutor.subject
      ? [tutor.subject]
      : ["Academic Mentoring"];
  const availabilitySlots =
    tutor.availability && tutor.availability.length > 0
      ? tutor.availability
      : ["Monday & Wednesday · 4:00 PM – 7:00 PM", "Saturday · 10:00 AM – 2:00 PM"];

  const tutorImage =
    tutor.avatar ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80";

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="bg-[#FBFBFA] border-b border-slate-200/80 pt-6 pb-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Link
                href="/tutors"
                className="hover:text-[#0A5C4C] transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Our tutors</span>
              </Link>
              <span>/</span>
              <span className="text-slate-800 font-bold">{tutor.name}</span>
            </nav>
          </div>
        </div>

        {/* Profile Hero Section */}
        <section className="py-10 md:py-14 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-4">
                <div className="relative aspect-[4/3] sm:aspect-square w-full rounded-3xl overflow-hidden shadow-md border-4 border-slate-100 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tutorImage}
                    alt={tutor.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="lg:col-span-8 flex flex-col items-start">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
                  Verified Academic Mentor
                </span>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight leading-tight mb-2 font-display">
                  Meet {tutor.name}
                </h1>

                <div className="text-sm sm:text-base font-semibold text-slate-600 mb-4 flex flex-wrap items-center gap-2">
                  <span>{roleLabel}</span>
                  <span>•</span>
                  <span>{languages.join(" & ")}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {(tutor.rating ?? 4.9).toFixed(1)} ({tutor.experienceYears ?? 5} yrs exp)
                  </span>
                </div>

                <p className="text-base sm:text-lg text-slate-700 leading-relaxed mb-6">
                  {tutor.bio ||
                    "Dedicated mentor focused on conceptual clarity, steady confidence, and personalized 1:1 guidance."}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    {tutor.gradeRange || "Grades 6–12"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    {tutor.education || "Certified Academic Instructor"}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#EAF5F2] text-[#0A5C4C] text-xs font-semibold">
                    1:1 Online Mentoring
                  </span>
                </div>

                <Link
                  href="/consultation"
                  className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white font-bold text-sm sm:text-base px-6 py-3.5 rounded-full shadow-xs hover:shadow transition-all group"
                >
                  <span>Book a consultation with {firstName}</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-12 md:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-10">
              {/* Specializations */}
              <div className="space-y-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
                  Subject Expertise
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
                  Subjects {firstName} teaches
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {specs.map((sub, idx) => {
                    const matchedProg = (allPrograms ?? []).find((p) =>
                      (p.subject || p.title || "")
                        .toLowerCase()
                        .includes(sub.toLowerCase())
                    );
                    return (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <span className="text-[10px] font-semibold text-slate-400 block mb-1">
                            {tutor.gradeRange || "Grades 6–12"}
                          </span>
                          <h4 className="text-base font-bold text-slate-900 mb-2">
                            {sub}
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            Personalized 1:1 concept mastery, coursework support, and exam readiness in {sub}.
                          </p>
                        </div>
                        <Link
                          href={
                            matchedProg
                              ? `/programs/${matchedProg.slug || matchedProg._id}`
                              : "/programs"
                          }
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0A5C4C] hover:underline"
                        >
                          <span>Explore programs</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-4 pt-6 border-t border-slate-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
                  Weekly Schedule
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
                  Typical availability
                </h2>

                <div className="space-y-2.5">
                  {availabilitySlots.map((slot, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700"
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#0A5C4C]" />
                        <span>{slot}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px]">
                        1:1 Online
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Sticky Card */}
            <div className="lg:col-span-4 sticky top-28">
              <div className="bg-[#EAF5F2] rounded-3xl p-7 border border-[#CCE8E0] shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-2 font-display">
                  Learn with {firstName}
                </h3>
                <p className="text-xs text-slate-600 mb-5">
                  Every session includes:
                </p>

                <ul className="space-y-3 mb-7 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                    <span>Tailored 1:1 lesson pacing</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                    <span>School syllabus &amp; homework support</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                    <span>Clear session summaries for parents</span>
                  </li>
                </ul>

                <Link
                  href="/consultation"
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-[#0A5C4C] hover:bg-[#08483b] text-white font-bold text-sm py-3.5 px-6 rounded-full shadow-xs hover:shadow transition-all group"
                >
                  <span>Book a free consultation</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <ConsultationBanner
          eyebrow="THEIR NEXT CHAPTER STARTS WITH A CONVERSATION"
          title="A good connection starts with a conversation."
          subtitle="No commitment. Just a helpful place to begin."
          buttonText="Book a free consultation"
          href="/consultation"
        />
      </main>

      <Footer />
    </div>
  );
}
