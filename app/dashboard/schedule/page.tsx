"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Video, X } from "lucide-react";
import type { ScheduleBlock } from "@/lib/api";
import { useWeeklyScheduleQuery } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const TIME_SLOTS = [
  "08.00",
  "09.00",
  "10.00",
  "11.00",
  "12.00",
  "13.00",
  "14.00",
  "15.00",
  "16.00",
  "17.00",
  "18.00",
  "7:00 PM",
  "20.00",
  "21.00",
];

const DAYS = [
  { index: 1, name: "Mo", day: "16", month: "Nov", fullDate: "Monday, 16 Nov 2026" },
  { index: 2, name: "Tu", day: "17", month: "Nov", fullDate: "Tuesday, 17 Nov 2026" },
  { index: 3, name: "We", day: "18", month: "Nov", fullDate: "Wednesday, 18 Nov 2026" },
  { index: 4, name: "Th", day: "19", month: "Nov", fullDate: "Thursday, 19 Nov 2026" },
  { index: 5, name: "Fr", day: "20", month: "Nov", fullDate: "Friday, 20 Nov 2026" },
  { index: 6, name: "Sa", day: "21", month: "Nov", fullDate: "Saturday, 21 Nov 2026" },
  { index: 7, name: "Su", day: "22", month: "Nov", fullDate: "Sunday, 22 Nov 2026" },
];

export default function SchedulePage() {
  const { data: remoteSchedules, isLoading: isScheduleLoading } = useWeeklyScheduleQuery();
  const [schedules, setSchedules] = useState<ScheduleBlock[]>([]);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  useEffect(() => {
    if (Array.isArray(remoteSchedules)) {
      setSchedules(remoteSchedules as any);
    }
  }, [remoteSchedules]);

  return (
    <div className="space-y-6 pb-12 font-sans select-none">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Schedule
        </h1>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-2xs cursor-pointer shrink-0 print:hidden"
        >
          Export PDF
        </button>
      </div>

      {!isScheduleLoading && schedules.length === 0 && (
        <div className="bg-white dark:bg-[#111f2c] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#0B1E2B] dark:text-slate-100">
              No scheduled classes yet
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Once you enroll in a program, its weekly class sessions scheduled by your academy will appear here automatically.
            </p>
          </div>
          <Link
            href="/dashboard/enrollment"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shrink-0"
          >
            Enroll in a Program →
          </Link>
        </div>
      )}

      {/* Weekly Timetable Grid */}
      <div className="bg-white dark:bg-[#111f2c] rounded-2xl border border-slate-300 dark:border-slate-700/70 shadow-sm overflow-x-auto relative">
        <div className="min-w-[1050px] relative">
          <div className="grid grid-cols-[80px_repeat(14,1fr)] border-b border-slate-300 dark:border-slate-700/70 bg-slate-50/50 dark:bg-[#162838] text-[11px] font-bold text-slate-700 dark:text-slate-200 text-center">
            <div className="p-2.5 border-r border-slate-300 dark:border-slate-700/70 font-mono">Day</div>
            {TIME_SLOTS.map((time, idx) => (
              <div
                key={idx}
                className="p-2.5 border-r border-slate-200 dark:border-slate-700/50 last:border-r-0 font-mono tracking-tight"
              >
                {time}
              </div>
            ))}
          </div>

          {isScheduleLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ) : (
            <div className="relative">
              {DAYS.map((day) => {
                const daySchedules = schedules.filter((s) => s.dayIndex === day.index);

                return (
                  <div
                    key={day.index}
                    className="grid grid-cols-[80px_repeat(14,1fr)] min-h-[64px] border-b border-slate-300 dark:border-slate-700/70 last:border-b-0 relative"
                  >
                    <div className="p-2 border-r border-slate-300 dark:border-slate-700/70 bg-slate-50/30 dark:bg-[#142433] flex flex-col items-center justify-center text-center">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                        {day.name}
                      </span>
                      <span className="text-sm font-black text-[#8B2323] dark:text-emerald-400 leading-none">
                        {day.day}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase font-mono">
                        {day.month}
                      </span>
                    </div>

                    {TIME_SLOTS.map((_, colIdx) => (
                      <div
                        key={colIdx}
                        className="border-r border-slate-200 dark:border-slate-700/40 last:border-r-0 h-full"
                      />
                    ))}

                    {daySchedules.map((item, itemIdx) => {
                      const offsetHours = item.startHour - 8;
                      const leftPercent = (offsetHours / 14) * 100;
                      const widthPercent = (item.durationHours / 14) * 100;

                      const blockKey = `${day.index}-${item.courseCode}-${item.section}-${item.startTime}-${itemIdx}`;
                      const isSelected = activeKey === blockKey;

                      return (
                        <Popover
                          key={blockKey}
                          open={isSelected}
                          onOpenChange={(open) => {
                            if (open) {
                              setActiveKey(blockKey);
                            } else {
                              setActiveKey((prev) => (prev === blockKey ? null : prev));
                            }
                          }}
                        >
                          <PopoverTrigger
                            render={
                              <button
                                type="button"
                                style={{
                                  left: `calc(80px + (100% - 80px) * ${leftPercent / 100})`,
                                  width: `calc((100% - 80px) * ${widthPercent / 100})`,
                                }}
                                className={`schedule-block absolute top-1 bottom-1 rounded-md p-1.5 flex flex-col justify-center text-center cursor-pointer transition-all border ${
                                  isSelected
                                    ? "bg-[#D9C2AD] border-[#8B2323] ring-2 ring-[#8B2323]/40 dark:bg-[#1f4459] dark:border-emerald-400 dark:ring-emerald-400/30 z-20 shadow-md"
                                    : "bg-[#EAD9C6] hover:bg-[#DFCCB7] border-[#CFB79F] dark:bg-[#183346] dark:hover:bg-[#1e3f56] dark:border-teal-500/40 z-10"
                                }`}
                              />
                            }
                          >
                            <span className="text-[11px] font-black tracking-tight text-[#8B2323] dark:text-emerald-300 border-b border-[#8B2323]/60 dark:border-emerald-400/40 pb-0.5 inline-block mx-auto leading-tight">
                              {item.courseCode}
                            </span>
                            <span className="text-[10px] font-bold text-[#3B2313] dark:text-slate-100 leading-tight mt-0.5">
                              {item.section}
                            </span>
                            <span className="text-[10px] font-medium text-[#5C3A21] dark:text-slate-300 leading-tight">
                              {item.buildingRoom}
                            </span>
                          </PopoverTrigger>

                          <PopoverContent
                            side="bottom"
                            align="start"
                            sideOffset={8}
                            className="w-80 rounded-2xl p-4 sm:p-5 border border-slate-200 bg-white/95 backdrop-blur-md shadow-xl font-sans text-xs text-slate-800 gap-0 print:hidden"
                          >
                            <div className="flex items-start justify-between pb-2 border-b border-slate-100">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B2323] bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                                Course Details
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveKey(null)}
                                className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                                aria-label="Close course details"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="space-y-1.5 pt-3">
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">Date :</span>
                                <span className="text-slate-800 font-semibold">{day.fullDate}</span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">Time :</span>
                                <span className="text-slate-800">
                                  {item.startTime} - {item.endTime}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">Course :</span>
                                <span className="text-slate-900 font-bold">
                                  {item.courseCode} {item.courseTitle}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">Section :</span>
                                <span className="text-slate-800">{item.section}</span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">Teaching Type :</span>
                                <span className="font-bold text-[#8B2323]">{item.teachingType}</span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">Building / Room :</span>
                                <span className="text-slate-800">{item.buildingRoom}</span>
                              </div>
                              {item.tutorName && (
                                <div className="flex">
                                  <span className="font-bold text-[#8B2323] w-28 shrink-0">Tutor :</span>
                                  <span className="text-slate-800 font-medium">{item.tutorName}</span>
                                </div>
                              )}
                            </div>

                            <div className="pt-3.5 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                              <Link
                                href="/dashboard/my-learning"
                                className="text-xs font-bold text-[#0A5C4C] hover:underline"
                              >
                                Course workspace →
                              </Link>
                              <button
                                type="button"
                                onClick={() => alert(`Connecting to room ${item.buildingRoom}...`)}
                                className="inline-flex items-center gap-1.5 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-2xs cursor-pointer"
                              >
                                <Video className="w-3.5 h-3.5" />
                                <span>Join room</span>
                              </button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
