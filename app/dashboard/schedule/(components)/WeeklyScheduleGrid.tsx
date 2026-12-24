"use client";

import React from "react";
import Link from "next/link";
import { Video, X, ArrowUpRight } from "lucide-react";
import type { ScheduleItem } from "@/lib/api/types";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  SCHEDULE_DAYS,
  SCHEDULE_EMPTY_STATE,
  SCHEDULE_TIME_SLOTS,
} from "@/constants/dashboard/schedule";

interface WeeklyScheduleGridProps {
  schedules: ScheduleItem[];
  isLoading: boolean;
  activeKey: string | null;
  onActiveKeyChange: (key: string | null) => void;
}

export function WeeklyScheduleGrid({
  schedules,
  isLoading,
  activeKey,
  onActiveKeyChange,
}: WeeklyScheduleGridProps) {
  return (
    <>
      {!isLoading && schedules.length === 0 && (
        <div className="bg-white dark:bg-[#111f2c] rounded-2xl border border-slate-200/80 dark:border-slate-700/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#0B1E2B] dark:text-slate-100">
              {SCHEDULE_EMPTY_STATE.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {SCHEDULE_EMPTY_STATE.description}
            </p>
          </div>
          <Link
            href={SCHEDULE_EMPTY_STATE.ctaHref}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shrink-0"
          >
            {SCHEDULE_EMPTY_STATE.ctaLabel}
          </Link>
        </div>
      )}

      <div className="bg-white dark:bg-[#111f2c] rounded-2xl border border-slate-300 dark:border-slate-700/70 shadow-sm overflow-x-auto relative">
        <div className="min-w-[1050px] relative">
          <div className="grid grid-cols-[80px_repeat(14,1fr)] border-b border-slate-300 dark:border-slate-700/70 bg-slate-50/50 dark:bg-[#162838] text-[11px] font-bold text-slate-700 dark:text-slate-200 text-center">
            <div className="p-2.5 border-r border-slate-300 dark:border-slate-700/70 font-mono">
              Day
            </div>
            {SCHEDULE_TIME_SLOTS.map((time, idx) => (
              <div
                key={idx}
                className="p-2.5 border-r border-slate-200 dark:border-slate-700/50 last:border-r-0 font-mono tracking-tight"
              >
                {time}
              </div>
            ))}
          </div>

          {isLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ) : (
            <div className="relative">
              {SCHEDULE_DAYS.map((day) => {
                const daySchedules = schedules.filter(
                  (s) => s.dayIndex === day.index
                );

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

                    {SCHEDULE_TIME_SLOTS.map((_, colIdx) => (
                      <div
                        key={colIdx}
                        className="border-r border-slate-200 dark:border-slate-700/40 last:border-r-0 h-full"
                      />
                    ))}

                    {daySchedules.map((item, itemIdx) => {
                      const startHour = item.startHour ?? 8;
                      const durationHours = item.durationHours ?? 1;
                      const offsetHours = startHour - 8;
                      const leftPercent = (offsetHours / 14) * 100;
                      const widthPercent = (durationHours / 14) * 100;

                      const blockKey = `${day.index}-${item.courseCode}-${item.section}-${item.startTime}-${itemIdx}`;
                      const isSelected = activeKey === blockKey;

                      return (
                        <Popover
                          key={blockKey}
                          open={isSelected}
                          onOpenChange={(open) => {
                            if (open) {
                              onActiveKeyChange(blockKey);
                            } else if (activeKey === blockKey) {
                              onActiveKeyChange(null);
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
                                onClick={() => onActiveKeyChange(null)}
                                className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                                aria-label="Close course details"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="space-y-1.5 pt-3">
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">
                                  Date :
                                </span>
                                <span className="text-slate-800 font-semibold">
                                  {day.fullDate}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">
                                  Time :
                                </span>
                                <span className="text-slate-800">
                                  {item.startTime} - {item.endTime}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">
                                  Course :
                                </span>
                                <span className="text-slate-900 font-bold">
                                  {item.courseCode} {item.courseTitle}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">
                                  Section :
                                </span>
                                <span className="text-slate-800">
                                  {item.section}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">
                                  Teaching Type :
                                </span>
                                <span className="font-bold text-[#8B2323]">
                                  {item.teachingType}
                                </span>
                              </div>
                              <div className="flex">
                                <span className="font-bold text-[#8B2323] w-28 shrink-0">
                                  Building / Room :
                                </span>
                                <span className="text-slate-800">
                                  {item.buildingRoom}
                                </span>
                              </div>
                              {item.tutorName && (
                                <div className="flex">
                                  <span className="font-bold text-[#8B2323] w-28 shrink-0">
                                    Tutor :
                                  </span>
                                  <span className="text-slate-800 font-medium">
                                    {item.tutorName}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="pt-3.5 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                              <Link
                                href={`/dashboard/schedule/${item._id}`}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#0A5C4C] hover:underline"
                              >
                                <span>Lesson details</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  alert(
                                    `Connecting to room ${item.buildingRoom}...`
                                  )
                                }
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

      {/* Quick List Links for Scheduled Sessions */}
      {!isLoading && schedules.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 print:hidden">
          {schedules.map((item) => (
            <Link
              key={item._id}
              href={`/dashboard/schedule/${item._id}`}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#0A5C4C]/40 shadow-2xs transition-all flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate">
                  {item.courseCode} · {item.courseTitle}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {item.startTime} – {item.endTime} · {item.buildingRoom}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#0A5C4C] shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
