"use client";

import React from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useSiteContactQuery } from "@/hooks/api";
import {
  DEFAULT_SITE_CONTACT,
  FOOTER_LINK_GROUPS,
  SITE_BRAND,
} from "@/constants/site";

export function Footer() {
  const { data: contact } = useSiteContactQuery();
  const supportEmail = contact?.email || DEFAULT_SITE_CONTACT.email;
  const supportPhone = contact?.phone || DEFAULT_SITE_CONTACT.phone;
  const facebookUrl = contact?.facebookUrl || DEFAULT_SITE_CONTACT.facebookUrl;
  const telegramUrl = contact?.telegramUrl || DEFAULT_SITE_CONTACT.telegramUrl;
  const youtubeUrl = contact?.youtubeUrl || DEFAULT_SITE_CONTACT.youtubeUrl;
  const tiktokUrl = contact?.tiktokUrl || DEFAULT_SITE_CONTACT.tiktokUrl;

  const socialLinks = [
    { label: "Facebook", href: facebookUrl },
    { label: "Telegram", href: telegramUrl },
    { label: "YouTube", href: youtubeUrl },
    { label: "TikTok", href: tiktokUrl },
  ];

  return (
    <footer className="bg-[#0B192C] text-slate-300 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-12">
          {/* Brand Info */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <Link href="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-xs">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white font-display">
                {SITE_BRAND.name}
              </span>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm mb-4">
              {SITE_BRAND.tagline}
            </p>

            <div className="text-xs text-slate-400 space-y-1 mb-4">
              <div>
                Email:{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-sky-300 hover:underline"
                >
                  {supportEmail}
                </a>
              </div>
              {supportPhone && (
                <div>
                  Phone:{" "}
                  <a
                    href={`tel:${supportPhone}`}
                    className="text-slate-200 hover:text-sky-300"
                  >
                    {supportPhone}
                  </a>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-sky-600 text-slate-200 hover:text-white transition-colors"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Dynamic Footer Link Groups */}
          {FOOTER_LINK_GROUPS.map((group) => (
            <div key={group.title} className={group.colSpanClass}>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {group.title}
              </h4>
              <ul className="space-y-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="hover:text-sky-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} {SITE_BRAND.fullName}. All rights reserved.
          </div>
          <div className="text-sky-400/80 font-medium">
            {SITE_BRAND.localesLabel}
          </div>
        </div>
      </div>
    </footer>
  );
}
