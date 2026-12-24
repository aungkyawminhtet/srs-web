"use client";

import React from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import { FadeInUp } from "@/components/shared/MotionPrimitives";
import { Skeleton } from "@/components/ui/skeleton";
import { ACTIVITIES_SECTION_LABELS } from "@/constants/activities";

export interface ActivitiesSiteContact {
  email?: string;
  phone?: string;
  address?: string;
  officeHours?: string;
  note?: string;
  facebookUrl?: string;
  telegramUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
}

interface ActivitiesContactSectionProps {
  contact?: ActivitiesSiteContact | null;
  isLoading: boolean;
}

export function ActivitiesContactSection({
  contact,
  isLoading,
}: ActivitiesContactSectionProps) {
  const labels = ACTIVITIES_SECTION_LABELS.contact;
  const email = contact?.email || labels.infoDefaults.email;
  const phone = contact?.phone || labels.infoDefaults.phone;
  const address = contact?.address || labels.infoDefaults.address;
  const officeHours = contact?.officeHours || labels.infoDefaults.officeHours;

  const socialLinks = [
    {
      label: "Facebook",
      href: contact?.facebookUrl || labels.socialDefaults.facebookUrl,
    },
    {
      label: "Telegram",
      href: contact?.telegramUrl || labels.socialDefaults.telegramUrl,
    },
    {
      label: "YouTube",
      href: contact?.youtubeUrl || labels.socialDefaults.youtubeUrl,
    },
    {
      label: "TikTok",
      href: contact?.tiktokUrl || labels.socialDefaults.tiktokUrl,
    },
  ];

  return (
    <section id="contact" className="scroll-mt-24">
      <FadeInUp className="bg-white/90 dark:bg-[#111f2c] backdrop-blur-xl rounded-3xl border border-sky-100 dark:border-slate-700/70 shadow-lg shadow-sky-500/5 p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
              {labels.eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
              {labels.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {contact?.note || labels.defaultNote}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={labels.consultationCta.href}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-bold rounded-full shadow-sm shadow-sky-500/20 transition-all"
              >
                <span>{labels.consultationCta.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-sky-200 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-sky-600"
                >
                  {social.label} <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {isLoading ? (
              <Skeleton className="h-32 sm:col-span-2 rounded-2xl" />
            ) : (
              <>
                <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <Mail className="w-3.5 h-3.5 text-sky-600" />
                    <span>{labels.fieldLabels.email}</span>
                  </div>
                  <a
                    href={`mailto:${email}`}
                    className="text-sm font-bold text-slate-900 dark:text-white hover:text-sky-600 break-all block"
                  >
                    {email}
                  </a>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <Phone className="w-3.5 h-3.5 text-sky-600" />
                    <span>{labels.fieldLabels.phone}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {phone}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-sky-600" />
                    <span>{labels.fieldLabels.location}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {address}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-sky-600" />
                    <span>{labels.fieldLabels.officeHours}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {officeHours}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </FadeInUp>
    </section>
  );
}
