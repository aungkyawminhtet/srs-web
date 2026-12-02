"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Send, CheckCircle2, MessageSquare } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { getStoredAuth } from "@/lib/api/client";

const FAQS = [
  {
    q: "How do I join a scheduled live class?",
    a: "Open the Schedule page and click on your class block to view the room details and click Join room.",
  },
  {
    q: "How do I enroll in a new course and pay tuition?",
    a: "Open Enrollment, select a program, transfer tuition via KBZPay, Wave Pay, CB Pay, or AYA Pay, and upload your receipt screenshot.",
  },
  {
    q: "Where can I find my Student ID or update my profile photo?",
    a: "Your Student ID is displayed in the top-right header. Click your profile menu and open Profile Details (or My profile in the sidebar) to upload your photo or edit personal details.",
  },
  {
    q: "How do I submit an assignment?",
    a: "Go to Assignments, click Submit next to the task, paste your solution link or attach your file, and submit for instructor grading.",
  },
];

export default function HelpSupportPage() {
  const [studentEmail, setStudentEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const auth = getStoredAuth();
    if (auth?.email) setStudentEmail(auth.email);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitted(true);
    setSubject("");
    setMessage("");
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Help
        </h1>

        <Link
          href="/dashboard/messages?advisor=Academic%20Support"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0A5C4C] hover:bg-slate-50"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chat with Support</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* FAQs */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 font-display">
            Frequently Asked Questions
          </h2>

          <Accordion className="divide-y divide-slate-100">
            {FAQS.map((faq, idx) => (
              <AccordionItem
                key={idx}
                value={`faq-${idx}`}
                className="border-none"
              >
                <AccordionTrigger className="py-3.5 text-xs sm:text-sm font-bold text-slate-800 hover:no-underline cursor-pointer">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-slate-600 leading-relaxed pb-3.5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Contact Support Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 font-display">
            Send a Question
          </h2>

          {submitted ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Request submitted</span>
              </div>
              <p>
                Our support team will follow up
                {studentEmail ? ` at ${studentEmail}` : ""} shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-[#0A5C4C] font-bold hover:underline pt-1 cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Short summary of your issue"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe how we can help..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Question</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
