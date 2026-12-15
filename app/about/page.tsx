"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Target,
  Users,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
  SoftSkyGlow,
} from "@/components/shared/MotionPrimitives";
import {
  useProgramsQuery,
  useTutorsQuery,
  useSiteContactQuery,
} from "@/hooks/api";

const PILLARS = [
  {
    icon: Target,
    title: "Personalized Learning Paths",
    description:
      "Every learner starts with a tailored academic plan aligned to their current grade, school syllabus, and confidence level.",
  },
  {
    icon: Users,
    title: "Dedicated Mentorship",
    description:
      "Vetted instructors teach live in interactive 1:1 and small-cohort sessions, giving students consistent weekly guidance.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Progress",
    description:
      "Clear schedules, structured assignments, and verified progress tracking keep students and families informed at every step.",
  },
];

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Free Academic Consultation",
    text: "Share your learner's grade, goals, and preferred schedule so our team can recommend the right track.",
  },
  {
    step: "02",
    title: "Matched Mentor & Program",
    text: "Get paired with a specialist tutor and enroll seamlessly into a structured subject or exam prep program.",
  },
  {
    step: "03",
    title: "Live Sessions & Growth",
    text: "Attend interactive classes, submit assignments through the student portal, and build lasting academic confidence.",
  },
];

export default function AboutUsPage() {
  const { data: programs } = useProgramsQuery();
  const { data: tutors } = useTutorsQuery();
  const { data: contact } = useSiteContactQuery();

  const programCount = (programs ?? []).length;
  const tutorCount = (tutors ?? []).length;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/70 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-14 pb-16 md:pt-20 md:pb-24">
          <SoftSkyGlow />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <FadeInUp className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100/80 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-400/25 text-sky-700 dark:text-sky-300 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>About Technoverse Myanmar</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08] font-display">
                  Empowering curious minds through{" "}
                  <span className="bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
                    human mentorship.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Technoverse Myanmar is a modern online coding, AI, and robotics education platform connecting students with caring, subject-expert mentors. We combine live instruction, structured curriculum, and clear student dashboards so every learner can thrive at their own pace.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Link
                      href="/programs"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-sm font-bold shadow-md shadow-sky-500/20 transition-all"
                    >
                      <span>Explore Programs</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </motion.div>
                  <Link
                    href="/tutors"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/90 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-700 text-sm font-bold transition-all"
                  >
                    <span>Meet Our Tutors</span>
                  </Link>
                </div>
              </FadeInUp>

              {/* Bento Stat Showcase */}
              <FadeInUp delay={0.12} className="lg:col-span-5">
                <div className="grid grid-cols-2 gap-4">
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="col-span-2 p-6 rounded-3xl bg-gradient-to-br from-sky-600 via-sky-500 to-blue-600 text-white shadow-xl shadow-sky-500/20 space-y-2"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-2xl font-black font-display">
                      Grades 1 – 12 &amp; Exam Prep
                    </div>
                    <p className="text-xs text-sky-100 leading-relaxed">
                      Structured 1:1 and small-group classes across STEM, languages, humanities, and university readiness.
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -4 }}
                    className="p-5 rounded-3xl bg-white/90 dark:bg-[#111f2c] backdrop-blur-md border border-sky-100 dark:border-slate-700/70 shadow-sm space-y-1"
                  >
                    <BookOpen className="w-5 h-5 text-sky-600 mb-1" />
                    <div className="text-3xl font-black text-slate-900 dark:text-white font-display">
                      {programCount > 0 ? `${programCount}+` : "Live"}
                    </div>
                    <div className="text-xs font-semibold text-slate-500">
                      Active Programs
                    </div>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -4 }}
                    className="p-5 rounded-3xl bg-white/90 dark:bg-[#111f2c] backdrop-blur-md border border-sky-100 dark:border-slate-700/70 shadow-sm space-y-1"
                  >
                    <Users className="w-5 h-5 text-blue-600 mb-1" />
                    <div className="text-3xl font-black text-slate-900 dark:text-white font-display">
                      {tutorCount > 0 ? `${tutorCount}+` : "1:1"}
                    </div>
                    <div className="text-xs font-semibold text-slate-500">
                      Certified Mentors
                    </div>
                  </motion.div>
                </div>
              </FadeInUp>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <FadeInUp className="max-w-2xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600 block">
                Our Values
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
                Designed around how students actually learn.
              </h2>
            </FadeInUp>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <StaggerItem key={pillar.title}>
                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
                      className="h-full bg-white dark:bg-[#111f2c] rounded-3xl p-7 border border-sky-100/90 dark:border-slate-700/70 shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300/80 transition-[border-color,box-shadow] duration-200 space-y-4 transform-gpu"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/70 dark:border-sky-400/20 text-sky-600 dark:text-sky-300 flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {pillar.description}
                      </p>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </section>

        {/* 3-Step Student Journey */}
        <section className="py-16 md:py-20 bg-gradient-to-b from-sky-50/70 to-white dark:from-[#0e1a26] dark:to-[#0b141d] border-y border-sky-100/80 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <FadeInUp className="max-w-2xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600 block">
                How Learning Works
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
                Three simple steps from first chat to real progress.
              </h2>
            </FadeInUp>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {JOURNEY_STEPS.map((item) => (
                <StaggerItem key={item.step}>
                  <div className="h-full bg-white dark:bg-[#111f2c] rounded-3xl p-7 border border-sky-100 dark:border-slate-700/70 shadow-xs space-y-3">
                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-xs font-black font-mono">
                      STEP {item.step}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* Contact Summary Card */}
        <section className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeInUp className="rounded-3xl bg-gradient-to-r from-[#0C2D48] via-[#0369A1] to-[#0284C7] text-white p-8 sm:p-10 lg:p-12 shadow-xl shadow-sky-600/15">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                    Connect With Us
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black font-display">
                    Have questions about our programs or mentors?
                  </h2>
                  <p className="text-sm text-sky-100/90 max-w-xl leading-relaxed">
                    {contact?.note ||
                      "Our academic coordinators are happy to guide you through curriculum options, schedules, and enrollment."}
                  </p>
                </div>

                <div className="lg:col-span-5 space-y-2.5 text-xs bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15">
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-sky-200 shrink-0" />
                    <span className="font-semibold">
                      {contact?.email || "support@technoversemyanmar.com"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-sky-200 shrink-0" />
                    <span className="font-semibold">
                      {contact?.phone || "+95 9 123 456 789"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-sky-200 shrink-0" />
                    <span className="font-semibold">
                      {contact?.address || "Yangon, Myanmar"}
                    </span>
                  </div>
                </div>
              </div>
            </FadeInUp>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
