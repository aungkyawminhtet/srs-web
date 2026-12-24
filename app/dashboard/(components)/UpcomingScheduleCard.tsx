"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { ScheduleItem } from "@/lib/api/types";
import {
  OVERVIEW_DAY_LABELS,
  UPCOMING_SCHEDULE_CARD_CONFIG,
} from "@/constants/dashboard/overview";

interface UpcomingScheduleCardProps {
  schedules: ScheduleItem[];
  isLoading: boolean;
}

export function UpcomingScheduleCard({
  schedules,
  isLoading,
}: UpcomingScheduleCardProps) {
  return (
    <div className="lg:col-span-12 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 font-display">
          {UPCOMING_SCHEDULE_CARD_CONFIG.title}
        </h2>
        <Link
          href={UPCOMING_SCHEDULE_CARD_CONFIG.viewAllHref}
          className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
        >
          <span>{UPCOMING_SCHEDULE_CARD_CONFIG.viewAllLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <Table className="text-xs">
        <TableHeader className="bg-slate-50/70">
          <TableRow>
            <TableHead className="py-3 px-4 font-bold text-slate-500">
              {UPCOMING_SCHEDULE_CARD_CONFIG.headers[0]}
            </TableHead>
            <TableHead className="py-3 px-3 font-bold text-slate-500">
              {UPCOMING_SCHEDULE_CARD_CONFIG.headers[1]}
            </TableHead>
            <TableHead className="py-3 px-4 text-right font-bold text-slate-500">
              {UPCOMING_SCHEDULE_CARD_CONFIG.headers[2]}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="py-3.5 px-4">
                  <Skeleton className="h-4 w-44" />
                </TableCell>
                <TableCell className="py-3.5 px-3">
                  <Skeleton className="h-4 w-32" />
                </TableCell>
                <TableCell className="py-3.5 px-4 text-right">
                  <Skeleton className="h-4 w-20 ml-auto" />
                </TableCell>
              </TableRow>
            ))
          ) : schedules.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="py-8 text-center text-slate-400">
                {UPCOMING_SCHEDULE_CARD_CONFIG.emptyText}
              </TableCell>
            </TableRow>
          ) : (
            schedules.slice(0, 6).map((item) => (
              <TableRow key={item._id}>
                <TableCell className="py-3.5 px-4">
                  <Link
                    href={`/dashboard/schedule/${item._id}`}
                    className="font-bold text-slate-900 hover:text-[#0A5C4C] transition-colors"
                  >
                    {item.courseCode} · {item.courseTitle}
                  </Link>
                  <div className="text-[11px] text-slate-500">
                    {item.section} · {item.teachingType}
                  </div>
                </TableCell>
                <TableCell className="py-3.5 px-3 text-slate-700 font-medium">
                  {item.dayOfWeek ||
                    (item.dayIndex ? OVERVIEW_DAY_LABELS[item.dayIndex] : item.dayLabel) ||
                    "Weekly"}{" "}
                  · {item.startTime} – {item.endTime}
                </TableCell>
                <TableCell className="py-3.5 px-4 text-right text-slate-600 font-mono">
                  {item.buildingRoom}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
