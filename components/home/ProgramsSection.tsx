"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, User, Users, BookOpen } from "lucide-react";
import { ProgramCard } from "@/components/shared/ProgramCard";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";
import { useProgramsQuery } from "@/hooks/api";

export function ProgramsSection() {
  const { data: dbPrograms, isLoading } = useProgramsQuery();
  const featuredPrograms = (dbPrograms ?? []).slice(0, 3);

  return (
    <section
      id="programs"
      className="py-16 md:py-22 bg-gradient-to-b from-sky-50/70 via-sky-50/30 to-white dark:from-[#0e1a26] dark:to-[#0b141d] border-y border-sky-100/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInUp className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block mb-2">
              Plans &amp; Grade Coverage
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight font-display">
              Meet their needs. Feed their curiosity.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
              From foundational math and reading to advanced exam preparation, tailored to your learner&apos;s curriculum.
            </p>
          </div>

          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 group transition-colors"
          >
            <span>View all programs</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </FadeInUp>

        {/* Live Featured Programs Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-7 border border-sky-100 space-y-4"
              >
                <Skeleton className="w-11 h-11 rounded-2xl" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : featuredPrograms.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {featuredPrograms.map((program) => (
              <StaggerItem key={program._id}>
                <ProgramCard program={program} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="bg-white/90 rounded-3xl p-8 border border-sky-100 text-center mb-12">
            <BookOpen className="w-7 h-7 text-sky-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">
              Programs published from the Admin Dashboard will appear here automatically.
            </p>
          </div>
        )}

        {/* Delivery Formats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-gradient-to-br from-sky-50 to-blue-50/70 dark:from-[#132334] dark:to-[#111f2c] rounded-3xl p-8 border border-sky-200/80 dark:border-sky-500/25 flex flex-col justify-between shadow-xs"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center mb-6 shadow-sm shadow-sky-500/25">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2 font-display">
                One-to-one tutoring
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                100% personalized attention with a dedicated mentor matched to your student&apos;s strengths, learning pace, and goals.
              </p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-sky-200/70 dark:border-sky-400/20">
              <span className="text-sm font-bold text-sky-700 dark:text-sky-300">
                Dedicated 1:1 Pace
              </span>
              <Link
                href="/tutors"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 dark:text-sky-300 hover:text-sky-700 group"
              >
                <span>Find a 1:1 mentor</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="bg-gradient-to-br from-indigo-50/80 to-sky-50/60 dark:from-[#182036] dark:to-[#111f2c] rounded-3xl p-8 border border-indigo-200/70 dark:border-indigo-400/25 flex flex-col justify-between shadow-xs"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center mb-6 shadow-sm shadow-indigo-500/25">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2 font-display">
                Small-group learning
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Interactive live sessions with 3 to 5 peers — ideal for collaborative problem-solving, exam prep cohorts, and guided workshops.
              </p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-indigo-200/60 dark:border-indigo-400/20">
              <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                3–5 Peer Cohorts
              </span>
              <Link
                href="/programs"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 group"
              >
                <span>Explore cohorts</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
