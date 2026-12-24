"use client";

import React from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { FadeInUp } from "@/components/shared/MotionPrimitives";
import { ABOUT_CONTACT_CARD } from "@/constants/about";

export interface AboutContactInfo {
  note?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface AboutContactBannerProps {
  contact?: AboutContactInfo | null;
}

export function AboutContactBanner({ contact }: AboutContactBannerProps) {
  return (
    <section className="py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInUp className="rounded-3xl bg-gradient-to-r from-[#0C2D48] via-[#0369A1] to-[#0284C7] text-white p-8 sm:p-10 lg:p-12 shadow-xl shadow-sky-600/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                {ABOUT_CONTACT_CARD.eyebrow}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black font-display">
                {ABOUT_CONTACT_CARD.title}
              </h2>
              <p className="text-sm text-sky-100/90 max-w-xl leading-relaxed">
                {contact?.note || ABOUT_CONTACT_CARD.defaultNote}
              </p>
            </div>

            <div className="lg:col-span-5 space-y-2.5 text-xs bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-200 shrink-0" />
                <span className="font-semibold">
                  {contact?.email || ABOUT_CONTACT_CARD.defaultEmail}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-200 shrink-0" />
                <span className="font-semibold">
                  {contact?.phone || ABOUT_CONTACT_CARD.defaultPhone}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-sky-200 shrink-0" />
                <span className="font-semibold">
                  {contact?.address || ABOUT_CONTACT_CARD.defaultAddress}
                </span>
              </div>
            </div>
          </div>
        </FadeInUp>
      </div>
    </section>
  );
}
