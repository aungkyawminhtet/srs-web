"use client";

import React from "react";
import Link from "next/link";
import type { ScheduleItem } from "@/lib/api/types";
import {
  parseTimeToHours,
  SCHEDULE_DAYS,
  SCHEDULE_TIME_SLOTS,
} from "@/constants/admin/scheduling";

interface WeeklyTimetableViewProps {
  schedules: ScheduleItem[];
}

export function WeeklyTimetableView({ schedules }: WeeklyTimetableViewProps) {
  return (
    <div className="bg-white dark:bg-[#111f2c] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-2xs overflow-x-auto">
      <div className="min-w-[1000px]">
        <div className="grid grid-cols-[80px_repeat(14,1fr)] border-b border-slate-200 dark:border-slate-700/70 bg-slate-50/70 dark:bg-[#162838] text-[11px] font-bold text-slate-600 dark:text-slate-300 text-center">
          <div className="p-2.5 border-r border-slate-200 dark:border-slate-700/70 font-mono">
            Day
          </div>
          {SCHEDULE_TIME_SLOTS.map((t) => (
            <div
              key={t}
              className="p-2.5 border-r border-slate-200/70 dark:border-slate-700/50 last:border-r-0 font-mono"
            >
              {t}
            </div>
          ))}
        </div>

        {SCHEDULE_DAYS.map((day) => {
          const dayBlocks = schedules.filter((s) => s.dayIndex === day.index);
          return (
            <div
              key={day.index}
              className="grid grid-cols-[80px_repeat(14,1fr)] min-h-[64px] border-b border-slate-200 dark:border-slate-700/70 last:border-b-0 relative"
            >
              <div className="p-2 border-r border-slate-200 dark:border-slate-700/70 bg-slate-50/40 dark:bg-[#142433] flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-200">
                {day.short}
              </div>
              {SCHEDULE_TIME_SLOTS.map((_, idx) => (
                <div
                  key={idx}
                  className="border-r border-slate-100 dark:border-slate-700/40 last:border-r-0"
                />
              ))}
              {dayBlocks.map((item) => {
                const startH =
                  item.startHour ?? parseTimeToHours(item.startTime);
                const durH = item.durationHours ?? 1.5;
                const leftPct = ((startH - 8) / 14) * 100;
                const widthPct = (durH / 14) * 100;

                return (
                  <Link
                    key={item._id}
                    href={`/admin/scheduling/${item._id}`}
                    style={{
                      left: `calc(80px + (100% - 80px) * ${leftPct / 100})`,
                      width: `calc((100% - 80px) * ${widthPct / 100})`,
                    }}
                    title={`${item.courseTitle} (${item.startTime}-${item.endTime}) — View schedule details`}
                    className="absolute top-1 bottom-1 rounded-lg p-1.5 bg-[#EAF5F2] hover:bg-[#d7ede7] dark:bg-[#183346] dark:hover:bg-[#1f4259] border border-[#0A5C4C]/35 dark:border-teal-500/40 text-center flex flex-col justify-center cursor-pointer transition-colors overflow-hidden"
                  >
                    <span className="text-[11px] font-black text-[#0A5C4C] dark:text-emerald-300 truncate">
                      {item.courseCode}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                      {item.courseTitle}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {item.buildingRoom}
                    </span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
