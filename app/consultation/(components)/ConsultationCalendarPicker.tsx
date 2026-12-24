"use client";

import React from "react";
import { Check, ChevronLeft, ChevronRight, Video } from "lucide-react";
import {
  CONSULTATION_HIGHLIGHTS,
  MONTH_NAMES,
  TIME_SLOTS,
  WEEKDAY_LABELS,
} from "@/constants/consultation";

export interface CalendarCell {
  dateKey: string;
  day: number;
  isPast: boolean;
  isToday: boolean;
}

interface ConsultationCalendarPickerProps {
  viewYear: number;
  viewMonth: number;
  minDateKey: string;
  selectedDateKey: string;
  selectedDateFormatted: string;
  selectedTime: string;
  timezone: string;
  calendarDays: Array<CalendarCell | null>;
  canGoPrevMonth: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDateKey: (dateKey: string) => void;
  onDateInputChange: (dateKey: string) => void;
  onSelectTime: (slot: string) => void;
}

export function ConsultationCalendarPicker({
  viewYear,
  viewMonth,
  minDateKey,
  selectedDateKey,
  selectedDateFormatted,
  selectedTime,
  timezone,
  calendarDays,
  canGoPrevMonth,
  onPrevMonth,
  onNextMonth,
  onSelectDateKey,
  onDateInputChange,
  onSelectTime,
}: ConsultationCalendarPickerProps) {
  const monthLabel = `${MONTH_NAMES[viewMonth]} ${viewYear}`;

  return (
    <div className="lg:col-span-5 space-y-6">
      {/* Dynamic Calendar Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 font-display">
            {CONSULTATION_HIGHLIGHTS.calendarTitle}
          </h3>
          <div className="flex items-center gap-1 text-slate-500">
            <button
              type="button"
              onClick={onPrevMonth}
              disabled={!canGoPrevMonth}
              className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNextMonth}
              className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">{monthLabel}</span>
          <input
            type="date"
            min={minDateKey}
            value={selectedDateKey}
            onChange={(e) => {
              if (e.target.value) {
                onDateInputChange(e.target.value);
              }
            }}
            aria-label="Pick consultation date"
            className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-[#0A5C4C] cursor-pointer"
          />
        </div>

        {/* Dynamic Calendar Matrix */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-sans">
          {WEEKDAY_LABELS.map((d) => (
            <div key={d} className="text-slate-400 font-bold py-1 text-[11px]">
              {d}
            </div>
          ))}

          {calendarDays.map((cell, idx) => {
            if (!cell) {
              return <div key={`blank-${idx}`} className="py-2" />;
            }
            const isSelected = selectedDateKey === cell.dateKey;
            return (
              <button
                key={cell.dateKey}
                type="button"
                disabled={cell.isPast}
                onClick={() => onSelectDateKey(cell.dateKey)}
                className={`py-2 rounded-xl font-semibold transition-all ${
                  isSelected
                    ? "bg-[#0A5C4C] text-white shadow-xs cursor-pointer"
                    : cell.isPast
                      ? "text-slate-300 cursor-not-allowed"
                      : cell.isToday
                        ? "bg-[#EAF5F2] text-[#0A5C4C] ring-1 ring-[#0A5C4C]/40 hover:bg-[#d8efe9] cursor-pointer"
                        : "hover:bg-[#EAF5F2] text-slate-800 cursor-pointer"
                }`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Slots Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 font-display">
            {selectedDateFormatted}
          </h3>
          <div className="text-xs text-slate-500 font-sans mt-0.5">
            Timezone: {timezone}
          </div>
        </div>

        {/* Time Slots */}
        <div className="flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => onSelectTime(slot)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedTime === slot
                  ? "bg-[#0B1E2B] text-white shadow-xs"
                  : "bg-[#FBFBFA] border border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {slot}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-1.5 font-sans pt-1">
          <Video className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>{CONSULTATION_HIGHLIGHTS.durationLabel}</span>
        </div>

        {/* What We'll Talk About */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
            {CONSULTATION_HIGHLIGHTS.topicsHeading}
          </span>
          <ul className="space-y-1.5 text-xs text-slate-600 font-sans">
            {CONSULTATION_HIGHLIGHTS.topics.map((topic) => (
              <li key={topic} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#0A5C4C] shrink-0 mt-0.5" />
                <span>{topic}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-400 italic pt-1 font-sans">
            {CONSULTATION_HIGHLIGHTS.attendanceNote}
          </p>
        </div>
      </div>
    </div>
  );
}
