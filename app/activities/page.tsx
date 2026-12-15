"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Trophy,
  Mail,
  Phone,
  MapPin,
  Clock,
  ExternalLink,
  X,
  ArrowRight,
} from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
  SoftSkyGlow,
} from "@/components/shared/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlatformPostsQuery, useSiteContactQuery } from "@/hooks/api";
import type { PlatformPostItem } from "@/lib/api/types";

export default function ActivitiesPage() {
  const { data: activities, isLoading: loadingActivities } =
    usePlatformPostsQuery({ type: "activity", published: true });
  const { data: achievements, isLoading: loadingAchievements } =
    usePlatformPostsQuery({ type: "achievement", published: true });
  const { data: contact, isLoading: loadingContact } = useSiteContactQuery();

  const [selectedPost, setSelectedPost] = useState<PlatformPostItem | null>(null);

  const activityList = activities ?? [];
  const achievementList = achievements ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/70 via-white to-sky-50/30 dark:from-[#0b141d] dark:via-[#0b141d] dark:to-[#0f1c29]">
      <Navbar />

      <main className="relative flex-1 py-12 md:py-16 overflow-hidden">
        <SoftSkyGlow />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Header */}
          <FadeInUp className="max-w-3xl space-y-4">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-sky-100/80 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-400/25 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              Community &amp; Milestones
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight font-display">
              Activities, Achievements &amp;{" "}
              <span className="bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
                Contact
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Explore our latest workshops, student milestones, and ways to connect with the Technoverse Myanmar team.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { label: "Activities", href: "#activities" },
                { label: "Achievements", href: "#achievements" },
                { label: "Contact", href: "#contact" },
              ].map((pill) => (
                <a
                  key={pill.href}
                  href={pill.href}
                  className="text-xs font-bold px-4 py-1.5 rounded-full bg-white/90 dark:bg-slate-800/80 border border-sky-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-600 transition-colors shadow-2xs"
                >
                  {pill.label}
                </a>
              ))}
            </div>
          </FadeInUp>

          {/* Section 1: Platform Activities */}
          <section id="activities" className="scroll-mt-24 space-y-6">
            <FadeInUp className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-300 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
                Platform Activities
              </h2>
            </FadeInUp>

            {loadingActivities ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-64 rounded-3xl" />
                ))}
              </div>
            ) : activityList.length === 0 ? (
              <div className="bg-white/90 dark:bg-[#111f2c] backdrop-blur-md rounded-3xl border border-sky-100 dark:border-slate-700/70 p-10 text-center text-sm text-slate-500">
                No activities published yet. Check back soon for upcoming workshops and events.
              </div>
            ) : (
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activityList.map((item) => (
                  <StaggerItem key={item._id}>
                    <motion.button
                      whileHover={{ y: -4 }}
                      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
                      type="button"
                      onClick={() => setSelectedPost(item)}
                      className="w-full h-full text-left bg-white dark:bg-[#111f2c] rounded-3xl border border-sky-100/90 dark:border-slate-700/70 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300/80 transition-[border-color,box-shadow] duration-200 flex flex-col cursor-pointer group transform-gpu"
                    >
                      {item.imageUrl && (
                        <div className="h-44 w-full bg-slate-100 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-100 dark:border-sky-800">
                              {item.category}
                            </span>
                            {item.eventDate && (
                              <span className="text-slate-400 font-medium">
                                {item.eventDate}
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-600 transition-colors font-display">
                            {item.title}
                          </h3>
                          {item.summary && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                              {item.summary}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 pt-1">
                          Read more <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </motion.button>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </section>

          {/* Section 2: Achievements */}
          <section id="achievements" className="scroll-mt-24 space-y-6">
            <FadeInUp className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-100/80 dark:bg-blue-950 text-blue-600 dark:text-blue-300 flex items-center justify-center">
                <Trophy className="w-4 h-4" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
                Achievements
              </h2>
            </FadeInUp>

            {loadingAchievements ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-48 rounded-3xl" />
                ))}
              </div>
            ) : achievementList.length === 0 ? (
              <div className="bg-white/90 dark:bg-[#111f2c] backdrop-blur-md rounded-3xl border border-sky-100 dark:border-slate-700/70 p-10 text-center text-sm text-slate-500">
                Student and platform achievements will appear here once published.
              </div>
            ) : (
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {achievementList.map((item) => (
                  <StaggerItem key={item._id}>
                    <motion.button
                      whileHover={{ y: -4 }}
                      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
                      type="button"
                      onClick={() => setSelectedPost(item)}
                      className="w-full h-full text-left bg-white dark:bg-[#111f2c] rounded-3xl border border-sky-100/90 dark:border-slate-700/70 p-6 shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300 transition-[border-color,box-shadow] duration-200 flex flex-col justify-between space-y-4 cursor-pointer group transform-gpu"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200/70">
                            {item.metricBadge || item.category}
                          </span>
                          {item.eventDate && (
                            <span className="text-[11px] text-slate-400">
                              {item.eventDate}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-600 transition-colors font-display">
                          {item.title}
                        </h3>
                        {item.summary && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                            {item.summary}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400">
                        View highlight <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </motion.button>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </section>

          {/* Section 3: Contact */}
          <section id="contact" className="scroll-mt-24">
            <FadeInUp className="bg-white/90 dark:bg-[#111f2c] backdrop-blur-xl rounded-3xl border border-sky-100 dark:border-slate-700/70 shadow-lg shadow-sky-500/5 p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                    Get in Touch
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
                    Contact our team
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {contact?.note ||
                      "Reach out to our academic team for program guidance, enrollment support, or partnership inquiries."}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href="/consultation"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-bold rounded-full shadow-sm shadow-sky-500/20 transition-all"
                    >
                      <span>Book Consultation</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href={
                        contact?.facebookUrl ||
                        "https://www.facebook.com/Technoverse.myanmar?mibextid=ZbWKwL"
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-sky-200 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-600"
                    >
                      Facebook <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={
                        contact?.telegramUrl || "https://t.me/+hwJ3Vwwk9mJhYjhl"
                      }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-sky-200 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-600"
                      >
                        Telegram <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={
                          contact?.youtubeUrl ||
                          "https://www.youtube.com/@technoversemyanmar7623"
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-sky-200 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-600"
                      >
                        YouTube <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={
                          (contact as any)?.tiktokUrl ||
                          "https://www.tiktok.com/@technoverse.myanm?_t=ZS-8y4QhpJtnIG&_r=1"
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-sky-200 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-600"
                      >
                        TikTok <ExternalLink className="w-3 h-3" />
                      </a>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {loadingContact ? (
                    <Skeleton className="h-32 sm:col-span-2 rounded-2xl" />
                  ) : (
                    <>
                      <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <Mail className="w-3.5 h-3.5 text-sky-600" />
                          <span>Email</span>
                        </div>
                        <a
                          href={`mailto:${contact?.email || "support@technoversemyanmar.com"}`}
                          className="text-sm font-bold text-slate-900 dark:text-white hover:text-sky-600 break-all block"
                        >
                          {contact?.email || "support@technoversemyanmar.com"}
                        </a>
                      </div>

                      <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <Phone className="w-3.5 h-3.5 text-sky-600" />
                          <span>Phone</span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {contact?.phone || "09953324555"}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <MapPin className="w-3.5 h-3.5 text-sky-600" />
                          <span>Location</span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {contact?.address || "Yangon, Myanmar"}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <Clock className="w-3.5 h-3.5 text-sky-600" />
                          <span>Office Hours</span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {contact?.officeHours || "Mon – Sat · 9:00 AM – 6:00 PM"}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </FadeInUp>
          </section>
        </div>
      </main>

      {/* Animated Post Detail Modal */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedPost(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="bg-white dark:bg-[#111f2c] rounded-3xl max-w-xl w-full overflow-hidden border border-sky-100 dark:border-slate-700 shadow-2xl relative my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/90 text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {selectedPost.imageUrl && (
                <div className="h-52 w-full bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedPost.imageUrl}
                    alt={selectedPost.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700">
                    {selectedPost.metricBadge || selectedPost.category}
                  </span>
                  {selectedPost.eventDate && (
                    <span className="text-slate-400">{selectedPost.eventDate}</span>
                  )}
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white font-display">
                  {selectedPost.title}
                </h3>
                {selectedPost.summary && (
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {selectedPost.summary}
                  </p>
                )}
                {selectedPost.content && (
                  <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap pt-2 border-t border-slate-100 dark:border-slate-800 max-h-72 overflow-y-auto">
                    {selectedPost.content}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
