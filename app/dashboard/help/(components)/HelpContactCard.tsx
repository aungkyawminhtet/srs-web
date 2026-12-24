"use client";

import React from "react";
import { CheckCircle2, Send } from "lucide-react";
import { STUDENT_HELP_CONFIG } from "@/constants/dashboard/help";

interface HelpContactCardProps {
  studentEmail: string;
  subject: string;
  onSubjectChange: (value: string) => void;
  message: string;
  onMessageChange: (value: string) => void;
  submitted: boolean;
  onResetSubmitted: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function HelpContactCard({
  studentEmail,
  subject,
  onSubjectChange,
  message,
  onMessageChange,
  submitted,
  onResetSubmitted,
  onSubmit,
}: HelpContactCardProps) {
  return (
    <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
      <h2 className="text-base font-bold text-slate-900 font-display">
        {STUDENT_HELP_CONFIG.contactHeading}
      </h2>

      {submitted ? (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{STUDENT_HELP_CONFIG.submittedTitle}</span>
          </div>
          <p>
            Our support team will follow up
            {studentEmail ? ` at ${studentEmail}` : ""} shortly.
          </p>
          <button
            type="button"
            onClick={onResetSubmitted}
            className="text-[#0A5C4C] font-bold hover:underline pt-1 cursor-pointer"
          >
            {STUDENT_HELP_CONFIG.sendAnotherLabel}
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1.5">
              {STUDENT_HELP_CONFIG.subjectLabel}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              placeholder={STUDENT_HELP_CONFIG.subjectPlaceholder}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A5C4C]"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">
              {STUDENT_HELP_CONFIG.messageLabel}
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder={STUDENT_HELP_CONFIG.messagePlaceholder}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A5C4C]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{STUDENT_HELP_CONFIG.submitLabel}</span>
          </button>
        </form>
      )}
    </div>
  );
}
