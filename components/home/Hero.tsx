"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { SoftSkyGlow } from "@/components/shared/MotionPrimitives";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-10 pb-16 md:pt-16 md:pb-24">
      <SoftSkyGlow />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col items-start text-left z-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100/85 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-400/25 text-sky-700 dark:text-sky-300 text-xs font-bold tracking-wider uppercase mb-6 shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>1:1 &amp; Small-Group Tutoring • Grades 1–12</span>
            </motion.div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-6 font-display">
              A little guidance. <br />
              <span className="bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 bg-clip-text text-transparent">
                A brighter future.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-8">
              From that first{" "}
              <span className="font-semibold text-slate-900 dark:text-white">
                “I get it!”
              </span>{" "}
              to lifelong milestones. Fun &amp; Learn matches your learner with certified mentors who adapt to their pace, style, and curriculum.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-8">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href="/tutors"
                  className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-base font-bold px-7 py-4 rounded-full shadow-lg shadow-sky-500/25 transition-all group w-full sm:w-auto"
                >
                  <span>Find your matched tutor</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/programs"
                  className="inline-flex items-center justify-center gap-2 bg-white/90 dark:bg-slate-800/80 backdrop-blur-md hover:bg-sky-50/70 border border-sky-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-sky-700 text-base font-semibold px-7 py-4 rounded-full transition-all w-full sm:w-auto"
                >
                  <span>Explore programs</span>
                </Link>
              </motion.div>
            </div>

            {/* Trust Checkmarks */}
            <div className="flex flex-wrap items-center gap-y-2.5 gap-x-6 text-sm font-medium text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-600" />
                <span>Personalized tutor matching</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-600" />
                <span>1:1 live interactive sessions</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-600" />
                <span>Structured progress tracking</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[450px] aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl shadow-sky-600/15 ring-4 ring-white/90 dark:ring-slate-800 bg-sky-50">
              <Image
                src="https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1200&auto=format&fit=crop"
                alt="Student smiling while learning online"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 450px"
                className="object-cover object-center hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-sky-950/35 via-transparent to-transparent pointer-events-none" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
