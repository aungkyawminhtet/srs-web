"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Video,
  Loader2,
  Phone,
  Mail,
  User,
} from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { FormSelect } from "@/components/shared/CustomSelect";
import { useProgramsQuery, useCreateConsultationMutation } from "@/hooks/api";
import type { ConsultationItem } from "@/lib/api/types";

const GRADE_OPTIONS = [
  "Grades K–4 (Elementary)",
  "Grades 5–6 (Upper elementary)",
  "Grades 7–8 (Middle school)",
  "Grade 9 (High school)",
  "Grade 10 (High school)",
  "Grade 11 (High school)",
  "Grade 12 (High school)",
  "College Pathway",
];

const TIME_SLOTS = [
  "9:00 AM",
  "11:00 AM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:30 PM",
];

function toDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export default function ConsultationPage() {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    toDateKey(today),
  );
  const [selectedTime, setSelectedTime] = useState("4:00 PM");
  const [timezone, setTimezone] = useState("Local Time");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState("Grade 9 (High school)");
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [helpNote, setHelpNote] = useState("");
  const [agree, setAgree] = useState(true);
  const [submittedRecord, setSubmittedRecord] =
    useState<ConsultationItem | null>(null);
  const [validationError, setValidationError] = useState("");

  const { data: programs, isLoading: programsLoading } = useProgramsQuery();
  const createConsultationMutation = useCreateConsultationMutation();

  const programList = useMemo(() => programs ?? [], [programs]);

  // Detect visitor's browser timezone dynamically
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setTimezone(tz);
    } catch {
      // keep default
    }
  }, []);

  // Pre-select first available program once loaded
  useEffect(() => {
    if (!selectedProgramId && programList.length > 0) {
      setSelectedProgramId(programList[0]._id);
    }
  }, [programList, selectedProgramId]);

  const programOptions = useMemo(() => {
    if (programList.length === 0) {
      return [
        {
          value: "general",
          label: "General Academic Consultation",
          description: "Discuss learning goals and tutor matching",
        },
      ];
    }
    return programList.map((p) => ({
      value: p._id,
      label: p.title,
      description: [p.subject || p.category, p.gradeLevel || p.level]
        .filter(Boolean)
        .join(" · "),
    }));
  }, [programList]);

  // Build dynamic calendar grid (Monday-first) for viewYear / viewMonth
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS getDay() (Sun=0..Sat=6) to Monday-first index (Mon=0..Sun=6)
    const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{
      dateKey: string;
      day: number;
      isPast: boolean;
      isToday: boolean;
    } | null> = [];

    for (let i = 0; i < leadingBlanks; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(viewYear, viewMonth, day);
      const dateKey = toDateKey(cellDate);
      cells.push({
        dateKey,
        day,
        isPast: cellDate.getTime() < today.getTime(),
        isToday: dateKey === toDateKey(today),
      });
    }

    return cells;
  }, [viewYear, viewMonth, today]);

  const monthLabel = useMemo(
    () =>
      new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
    [viewYear, viewMonth],
  );

  const selectedDateFormatted = useMemo(() => {
    const d = parseDateKey(selectedDateKey);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [selectedDateKey]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!fullName.trim()) {
      setValidationError("Please enter your full name.");
      return;
    }
    if (!email.trim()) {
      setValidationError("Please enter your email address.");
      return;
    }
    if (!phone.trim()) {
      setValidationError("Please enter your phone number.");
      return;
    }
    if (!grade) {
      setValidationError(
        "Please select your child's grade before confirming your consultation.",
      );
      return;
    }
    if (!agree) {
      setValidationError(
        "Please agree to be contacted about this consultation.",
      );
      return;
    }

    const chosenProgram = programList.find((p) => p._id === selectedProgramId);
    const programTitle =
      chosenProgram?.title || "General Academic Consultation";

    try {
      const created = await createConsultationMutation.mutateAsync({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        grade,
        programId: chosenProgram?._id,
        programTitle,
        preferredDate: selectedDateKey,
        preferredTime: selectedTime,
        timezone,
        notes: helpNote.trim(),
      });

      setSubmittedRecord(created);
    } catch (err: any) {
      setValidationError(
        err?.message ||
          "Could not submit consultation request. Please try again.",
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1 py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block mb-2 font-mono">
              A SIMPLE START • FREE 20-MINUTE CONVERSATION
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B1E2B] tracking-tight font-display mb-3">
              Let&apos;s find their starting point.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
              Tell us a little about your family and choose a time to talk. No
              payment, no pressure—just a helpful next step.
            </p>
          </div>

          {/* Stepper Bar */}
          {/* <div className="bg-[#EAF5F2] rounded-2xl px-6 py-3.5 mb-10 flex flex-wrap items-center gap-6 text-xs sm:text-sm font-semibold text-slate-600 font-sans border border-[#CCE8E0]">
            <div className="flex items-center gap-2 text-[#0A5C4C]">
              <span className="w-5 h-5 rounded-full bg-[#0A5C4C] text-white text-[11px] font-bold flex items-center justify-center">
                1
              </span>
              <span>Choose a time</span>
            </div>
            <span className="text-slate-300">/</span>
            <div
              className={`flex items-center gap-2 ${
                submittedRecord ? "text-[#0A5C4C]" : "text-slate-700"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center">
                2
              </span>
              <span>Tell us about your child</span>
            </div>
            <span className="text-slate-300">/</span>
            <div
              className={`flex items-center gap-2 ${
                submittedRecord ? "text-[#0A5C4C] font-bold" : "text-slate-400"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center">
                3
              </span>
              <span>Confirm your conversation</span>
            </div>
          </div> */}

          {submittedRecord ? (
            /* Post-Booking Confirmation Card */
            <div className="bg-[#EAF5F2] rounded-3xl p-8 sm:p-12 border border-[#CCE8E0] shadow-sm space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
                  REQUEST #{submittedRecord.requestCode} • RECEIVED
                </span>
                <span className="px-3 py-1 bg-white text-[#0A5C4C] font-bold text-xs rounded-full border border-[#CCE8E0] capitalize">
                  Status: {submittedRecord.status}
                </span>
              </div>

              <div>
                <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] font-display">
                  You&apos;re booked. We&apos;ll take the next step together.
                </h2>
                <p className="text-lg font-bold text-[#0A5C4C] mt-2 font-display">
                  {selectedDateFormatted} • {submittedRecord.preferredTime} (
                  {submittedRecord.timezone || timezone})
                </p>
              </div>

              <div className="bg-white/90 backdrop-blur-xs rounded-2xl p-6 border border-[#CCE8E0] text-sm text-slate-700 font-sans space-y-2">
                <p>
                  Thank you,{" "}
                  <span className="font-semibold text-slate-900">
                    {submittedRecord.fullName}
                  </span>
                  . Our admissions team has received your consultation request
                  and will contact you at{" "}
                  <span className="font-semibold text-slate-900">
                    {submittedRecord.email}
                  </span>{" "}
                  or{" "}
                  <span className="font-semibold text-slate-900">
                    {submittedRecord.phone}
                  </span>
                  .
                </p>
                <p className="text-xs text-slate-500">
                  Program:{" "}
                  <span className="font-medium text-slate-800">
                    {submittedRecord.programTitle}
                  </span>{" "}
                  • Grade:{" "}
                  <span className="font-medium text-slate-800">
                    {submittedRecord.grade}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRecord(null);
                    setFullName("");
                    setEmail("");
                    setPhone("");
                    setHelpNote("");
                  }}
                  className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-sm font-bold px-6 py-3.5 rounded-full shadow-xs transition-all cursor-pointer"
                >
                  <span>Book another consultation</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-semibold px-6 py-3.5 rounded-full transition-all"
                >
                  <span>Explore programs</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            /* 2-Column Booking Form */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Dynamic Calendar & Time Slots */}
              <div className="lg:col-span-5 space-y-6">
                {/* Dynamic Calendar Card */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 font-display">
                      Choose a day
                    </h3>
                    <div className="flex items-center gap-1 text-slate-500">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        disabled={!canGoPrevMonth}
                        className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                        aria-label="Previous month"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer"
                        aria-label="Next month"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      {monthLabel}
                    </span>
                    <input
                      type="date"
                      min={toDateKey(today)}
                      value={selectedDateKey}
                      onChange={(e) => {
                        if (!e.target.value) return;
                        setSelectedDateKey(e.target.value);
                        const d = parseDateKey(e.target.value);
                        setViewYear(d.getFullYear());
                        setViewMonth(d.getMonth());
                      }}
                      aria-label="Pick consultation date"
                      className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-[#0A5C4C] cursor-pointer"
                    />
                  </div>

                  {/* Dynamic Calendar Matrix */}
                  <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-sans">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                      (d) => (
                        <div
                          key={d}
                          className="text-slate-400 font-bold py-1 text-[11px]"
                        >
                          {d}
                        </div>
                      ),
                    )}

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
                          onClick={() => setSelectedDateKey(cell.dateKey)}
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
                        onClick={() => setSelectedTime(slot)}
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
                    <span>20 minutes • Online video conversation</span>
                  </div>

                  {/* What We'll Talk About */}
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
                      What We&apos;ll Talk About
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-600 font-sans">
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#0A5C4C] shrink-0 mt-0.5" />
                        <span>
                          Your child&apos;s goals and current learning needs
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#0A5C4C] shrink-0 mt-0.5" />
                        <span>Programs, format and tutor matching</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#0A5C4C] shrink-0 mt-0.5" />
                        <span>Weekly schedule and study routine</span>
                      </li>
                    </ul>
                    <p className="text-[11px] text-slate-400 italic pt-1 font-sans">
                      Your child is welcome to join, but does not need to
                      attend.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Family Details Form */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 font-display">
                    A little about your family
                  </h2>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">
                    Required fields are marked with an asterisk.
                  </p>
                </div>

                {validationError && (
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-800">
                    <div className="font-bold">One more detail to check</div>
                    <div>{validationError}</div>
                  </div>
                )}

                <form onSubmit={handleBooking} className="space-y-4 font-sans">
                  {/* Full Name Only */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Full name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Name"
                        required
                        className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10"
                      />
                    </div>
                  </div>

                  {/* Email & Phone Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Email address *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email"
                          required
                          className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Phone number *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Phone"
                          required
                          className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Child's Grade & Main Area of Interest (Live Programs) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Child&apos;s grade *
                      </label>
                      <FormSelect
                        value={grade}
                        onChange={setGrade}
                        options={GRADE_OPTIONS.map((g) => ({
                          value: g,
                          label: g,
                        }))}
                        placeholder="Choose a grade..."
                        className="bg-white h-[42px]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Main area of interest *
                      </label>
                      <FormSelect
                        value={
                          selectedProgramId ||
                          (programOptions[0]?.value ?? "general")
                        }
                        onChange={setSelectedProgramId}
                        options={programOptions}
                        placeholder={
                          programsLoading
                            ? "Loading programs..."
                            : "Select a program..."
                        }
                        className="bg-white h-[42px]"
                      />
                    </div>
                  </div>

                  {/* What would you like help with */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      What would you like help with?
                    </label>
                    <textarea
                      rows={3}
                      value={helpNote}
                      onChange={(e) => setHelpNote(e.target.value)}
                      placeholder="Any specifics you'd like us to know?"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10 resize-none"
                    />
                  </div>

                  {/* Agreement */}
                  <div className="pt-1">
                    <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agree}
                        onChange={(e) => setAgree(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#0A5C4C] focus:ring-[#0A5C4C]"
                      />
                      <span>
                        I agree to be contacted about this consultation and have
                        read the{" "}
                        <Link
                          href="/contact#faq"
                          className="text-[#0A5C4C] hover:underline font-semibold"
                        >
                          privacy policy
                        </Link>
                        .
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={createConsultationMutation.isPending}
                      className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-sm font-bold px-7 py-3.5 rounded-full shadow-xs hover:shadow transition-all cursor-pointer disabled:opacity-60"
                    >
                      {createConsultationMutation.isPending && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                      <span>
                        {createConsultationMutation.isPending
                          ? "Submitting..."
                          : "Confirm free consultation"}
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400 italic pt-1">
                    No payment required. Our team will reach out using your
                    email or phone number.
                  </p>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
