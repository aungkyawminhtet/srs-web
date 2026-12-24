"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { useProgramsQuery, useCreateConsultationMutation } from "@/hooks/api";
import type { ConsultationItem } from "@/lib/api/types";
import {
  CONSULTATION_FORM_COPY,
  DEFAULT_CONSULTATION_GRADE,
  DEFAULT_CONSULTATION_TIME,
  DEFAULT_TIMEZONE_LABEL,
  FALLBACK_PROGRAM_OPTION,
} from "@/constants/consultation";
import { ConsultationHero } from "./(components)/ConsultationHero";
import {
  ConsultationCalendarPicker,
  type CalendarCell,
} from "./(components)/ConsultationCalendarPicker";
import { ConsultationBookingForm } from "./(components)/ConsultationBookingForm";
import { ConsultationConfirmation } from "./(components)/ConsultationConfirmation";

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
  const [selectedTime, setSelectedTime] = useState<string>(
    DEFAULT_CONSULTATION_TIME,
  );
  const [timezone, setTimezone] = useState<string>(DEFAULT_TIMEZONE_LABEL);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState<string>(DEFAULT_CONSULTATION_GRADE);
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [helpNote, setHelpNote] = useState("");
  const [agree, setAgree] = useState(true);
  const [submittedRecord, setSubmittedRecord] =
    useState<ConsultationItem | null>(null);
  const [validationError, setValidationError] = useState("");

  const { data: programs, isLoading: programsLoading } = useProgramsQuery();
  const createConsultationMutation = useCreateConsultationMutation();

  const programList = useMemo(() => programs ?? [], [programs]);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setTimezone(tz);
    } catch {
      // keep default
    }
  }, []);

  useEffect(() => {
    if (!selectedProgramId && programList.length > 0) {
      setSelectedProgramId(programList[0]._id);
    }
  }, [programList, selectedProgramId]);

  const programOptions = useMemo(() => {
    if (programList.length === 0) {
      return [
        {
          value: FALLBACK_PROGRAM_OPTION.value,
          label: FALLBACK_PROGRAM_OPTION.label,
          description: FALLBACK_PROGRAM_OPTION.description,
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

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<CalendarCell | null> = [];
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

    const msgs = CONSULTATION_FORM_COPY.validationMessages;
    if (!fullName.trim()) {
      setValidationError(msgs.fullName);
      return;
    }
    if (!email.trim()) {
      setValidationError(msgs.email);
      return;
    }
    if (!phone.trim()) {
      setValidationError(msgs.phone);
      return;
    }
    if (!grade) {
      setValidationError(msgs.grade);
      return;
    }
    if (!agree) {
      setValidationError(msgs.agree);
      return;
    }

    const chosenProgram = programList.find((p) => p._id === selectedProgramId);
    const programTitle =
      chosenProgram?.title || FALLBACK_PROGRAM_OPTION.label;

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
    } catch (err: unknown) {
      setValidationError(
        err instanceof Error && err.message ? err.message : msgs.submitError,
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA]">
      <Navbar />

      <main className="flex-1 py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ConsultationHero />

          {submittedRecord ? (
            <ConsultationConfirmation
              record={submittedRecord}
              selectedDateFormatted={selectedDateFormatted}
              fallbackTimezone={timezone}
              onBookAnother={() => {
                setSubmittedRecord(null);
                setFullName("");
                setEmail("");
                setPhone("");
                setHelpNote("");
              }}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <ConsultationCalendarPicker
                viewYear={viewYear}
                viewMonth={viewMonth}
                minDateKey={toDateKey(today)}
                selectedDateKey={selectedDateKey}
                selectedDateFormatted={selectedDateFormatted}
                selectedTime={selectedTime}
                timezone={timezone}
                calendarDays={calendarDays}
                canGoPrevMonth={canGoPrevMonth}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onSelectDateKey={setSelectedDateKey}
                onDateInputChange={(val) => {
                  setSelectedDateKey(val);
                  const d = parseDateKey(val);
                  setViewYear(d.getFullYear());
                  setViewMonth(d.getMonth());
                }}
                onSelectTime={setSelectedTime}
              />

              <ConsultationBookingForm
                fullName={fullName}
                email={email}
                phone={phone}
                grade={grade}
                selectedProgramId={selectedProgramId}
                helpNote={helpNote}
                agree={agree}
                validationError={validationError}
                isSubmitting={createConsultationMutation.isPending}
                programsLoading={programsLoading}
                programOptions={programOptions}
                onFullNameChange={setFullName}
                onEmailChange={setEmail}
                onPhoneChange={setPhone}
                onGradeChange={setGrade}
                onProgramChange={setSelectedProgramId}
                onHelpNoteChange={setHelpNote}
                onAgreeChange={setAgree}
                onSubmit={handleBooking}
              />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
