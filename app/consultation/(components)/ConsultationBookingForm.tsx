"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Mail, Phone, User } from "lucide-react";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  CONSULTATION_FORM_COPY,
  FALLBACK_PROGRAM_OPTION,
  GRADE_OPTIONS,
} from "@/constants/consultation";

export interface ConsultationProgramSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface ConsultationBookingFormProps {
  fullName: string;
  email: string;
  phone: string;
  grade: string;
  selectedProgramId: string;
  helpNote: string;
  agree: boolean;
  validationError: string;
  isSubmitting: boolean;
  programsLoading: boolean;
  programOptions: ConsultationProgramSelectOption[];
  onFullNameChange: (val: string) => void;
  onEmailChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onGradeChange: (val: string) => void;
  onProgramChange: (val: string) => void;
  onHelpNoteChange: (val: string) => void;
  onAgreeChange: (val: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ConsultationBookingForm({
  fullName,
  email,
  phone,
  grade,
  selectedProgramId,
  helpNote,
  agree,
  validationError,
  isSubmitting,
  programsLoading,
  programOptions,
  onFullNameChange,
  onEmailChange,
  onPhoneChange,
  onGradeChange,
  onProgramChange,
  onHelpNoteChange,
  onAgreeChange,
  onSubmit,
}: ConsultationBookingFormProps) {
  return (
    <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900 font-display">
          {CONSULTATION_FORM_COPY.heading}
        </h2>
        <p className="text-xs text-slate-400 font-sans mt-0.5">
          {CONSULTATION_FORM_COPY.requiredNote}
        </p>
      </div>

      {validationError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-800">
          <div className="font-bold">
            {CONSULTATION_FORM_COPY.validationHeading}
          </div>
          <div>{validationError}</div>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4 font-sans">
        {/* Full Name */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Full name *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => onFullNameChange(e.target.value)}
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
                onChange={(e) => onEmailChange(e.target.value)}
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
                onChange={(e) => onPhoneChange(e.target.value)}
                placeholder="Phone"
                required
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10"
              />
            </div>
          </div>
        </div>

        {/* Child's Grade & Main Area of Interest */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Child&apos;s grade *
            </label>
            <FormSelect
              value={grade}
              onChange={onGradeChange}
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
                (programOptions[0]?.value ?? FALLBACK_PROGRAM_OPTION.value)
              }
              onChange={onProgramChange}
              options={programOptions}
              placeholder={
                programsLoading ? "Loading programs..." : "Select a program..."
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
            onChange={(e) => onHelpNoteChange(e.target.value)}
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
              onChange={(e) => onAgreeChange(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#0A5C4C] focus:ring-[#0A5C4C]"
            />
            <span>
              I agree to be contacted about this consultation and have read the{" "}
              <Link
                href={CONSULTATION_FORM_COPY.privacyHref}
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
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-sm font-bold px-7 py-3.5 rounded-full shadow-xs hover:shadow transition-all cursor-pointer disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {isSubmitting
                ? CONSULTATION_FORM_COPY.submittingLabel
                : CONSULTATION_FORM_COPY.submitLabel}
            </span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] text-slate-400 italic pt-1">
          {CONSULTATION_FORM_COPY.noPaymentNote}
        </p>
      </form>
    </div>
  );
}
