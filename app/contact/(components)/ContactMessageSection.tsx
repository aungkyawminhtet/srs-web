"use client";

import React, { useState } from "react";
import { ArrowUpRight, Check, CheckCircle2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CONTACT_FORM_DEFAULTS,
  CONTACT_LANGUAGE_OPTIONS,
  CONTACT_LISTENING_POINTS,
  CONTACT_LISTENING_SECTION,
  CONTACT_TOPIC_OPTIONS,
} from "@/constants/contact";

export function ContactMessageSection() {
  const [name, setName] = useState<string>(CONTACT_FORM_DEFAULTS.name);
  const [email, setEmail] = useState<string>(CONTACT_FORM_DEFAULTS.email);
  const [topic, setTopic] = useState<string>(CONTACT_FORM_DEFAULTS.topic);
  const [language, setLanguage] = useState<string>(
    CONTACT_FORM_DEFAULTS.language,
  );
  const [message, setMessage] = useState<string>(CONTACT_FORM_DEFAULTS.message);
  const [agree, setAgree] = useState<boolean>(CONTACT_FORM_DEFAULTS.agree);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div
      id="message-form"
      className="bg-[#EAF5F2]/60 rounded-3xl p-8 sm:p-12 border border-[#CCE8E0] scroll-mt-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Info */}
        <div className="lg:col-span-5 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A5C4C] block font-mono">
            {CONTACT_LISTENING_SECTION.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0B1E2B] font-display">
            {CONTACT_LISTENING_SECTION.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-sans">
            {CONTACT_LISTENING_SECTION.description}
          </p>

          <ul className="space-y-2.5 pt-2 text-xs sm:text-sm text-slate-800 font-sans">
            {CONTACT_LISTENING_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#0A5C4C] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <p className="text-[11px] text-slate-500 italic pt-2 leading-relaxed font-sans border-t border-[#CCE8E0]">
            {CONTACT_LISTENING_SECTION.disclaimer}
          </p>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <h3 className="text-xl font-bold text-slate-900 font-display">
            {CONTACT_LISTENING_SECTION.formHeading}
          </h3>

          {submitted ? (
            <div className="bg-[#EAF5F2] rounded-2xl p-6 border border-[#CCE8E0] space-y-2 font-sans">
              <div className="flex items-center gap-2 text-[#0A5C4C] font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{CONTACT_LISTENING_SECTION.confirmationBadge}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Thank you, {name}! Our family team will reply to{" "}
                <span className="font-semibold text-slate-900">{email}</span>{" "}
                within 24 hours. You don&apos;t need to submit the same message
                again.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-bold text-[#0A5C4C] hover:underline"
                >
                  {CONTACT_LISTENING_SECTION.sendAnotherLabel}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 font-sans text-xs sm:text-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Your name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Email address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Topic *
                  </label>
                  <Select
                    value={topic}
                    onValueChange={(val) => val && setTopic(val)}
                  >
                    <SelectTrigger className="w-full bg-white border-slate-200 text-xs sm:text-sm text-slate-700 h-10">
                      <SelectValue placeholder="Topic" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTACT_TOPIC_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Preferred language
                  </label>
                  <Select
                    value={language}
                    onValueChange={(val) => val && setLanguage(val)}
                  >
                    <SelectTrigger className="w-full bg-white border-slate-200 text-xs sm:text-sm text-slate-700 h-10">
                      <SelectValue placeholder="Preferred language" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTACT_LANGUAGE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Your message *
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0A5C4C] focus:ring-2 focus:ring-[#0A5C4C]/10 resize-none"
                />
              </div>

              <div className="pt-1">
                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    required
                    className="mt-0.5 rounded border-slate-300 text-[#0A5C4C] focus:ring-[#0A5C4C]"
                  />
                  <span>{CONTACT_LISTENING_SECTION.privacyText}</span>
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-sm font-bold px-7 py-3.5 rounded-full shadow-xs hover:shadow transition-all cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {loading
                      ? CONTACT_LISTENING_SECTION.submittingLabel
                      : CONTACT_LISTENING_SECTION.submitLabel}
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
