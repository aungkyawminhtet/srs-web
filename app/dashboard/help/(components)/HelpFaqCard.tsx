"use client";

import React from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  STUDENT_HELP_CONFIG,
  STUDENT_HELP_FAQS,
} from "@/constants/dashboard/help";

export function HelpFaqCard() {
  return (
    <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
      <h2 className="text-base font-bold text-slate-900 font-display">
        {STUDENT_HELP_CONFIG.faqHeading}
      </h2>

      <Accordion className="divide-y divide-slate-100">
        {STUDENT_HELP_FAQS.map((faq, idx) => (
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
  );
}
