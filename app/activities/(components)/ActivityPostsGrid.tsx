"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, ArrowRight } from "lucide-react";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";
import type { PlatformPostItem } from "@/lib/api/types";
import {
  ACTIVITIES_EMPTY_STATES,
  ACTIVITIES_SECTION_LABELS,
} from "@/constants/activities";

interface ActivityPostsGridProps {
  posts: PlatformPostItem[];
  isLoading: boolean;
}

export function ActivityPostsGrid({ posts, isLoading }: ActivityPostsGridProps) {
  return (
    <section id="activities" className="scroll-mt-24 space-y-6">
      <FadeInUp className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-300 flex items-center justify-center">
          <Calendar className="w-4 h-4" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
          {ACTIVITIES_SECTION_LABELS.activities.title}
        </h2>
      </FadeInUp>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-3xl" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white/90 dark:bg-[#111f2c] backdrop-blur-md rounded-3xl border border-sky-100 dark:border-slate-700/70 p-10 text-center text-sm text-slate-500">
          {ACTIVITIES_EMPTY_STATES.activities}
        </div>
      ) : (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((item) => {
            const detailId = (item as PlatformPostItem & { slug?: string }).slug || item._id;
            return (
              <StaggerItem key={item._id}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 32,
                    mass: 0.6,
                  }}
                  className="h-full transform-gpu"
                >
                  <Link
                    href={`/activities/${detailId}`}
                    className="w-full h-full text-left bg-white dark:bg-[#111f2c] rounded-3xl border border-sky-100/90 dark:border-slate-700/70 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-sky-500/10 hover:border-sky-300/80 transition-[border-color,box-shadow] duration-200 flex flex-col cursor-pointer group"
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
                        {ACTIVITIES_SECTION_LABELS.activities.cardCta}{" "}
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}
    </section>
  );
}
