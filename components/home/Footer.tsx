"use client";

import React from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useSiteContactQuery } from "@/hooks/api";

export function Footer() {
  const { data: contact } = useSiteContactQuery();
  const supportEmail = contact?.email || "support@technoversemyanmar.com";
  const supportPhone = contact?.phone || "09953324555";
  const facebookUrl =
    contact?.facebookUrl ||
    "https://www.facebook.com/Technoverse.myanmar?mibextid=ZbWKwL";
  const telegramUrl =
    contact?.telegramUrl || "https://t.me/+hwJ3Vwwk9mJhYjhl";
  const youtubeUrl =
    contact?.youtubeUrl || "https://www.youtube.com/@technoversemyanmar7623";
  const tiktokUrl =
    (contact as any)?.tiktokUrl ||
    "https://www.tiktok.com/@technoverse.myanm?_t=ZS-8y4QhpJtnIG&_r=1";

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
                Technoverse
              </span>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm mb-4">
              Technoverse Myanmar — Online Coding, 3D Modeling, AI Exploration, Arduino &amp; IoT Robotics programs for kids and young learners.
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
              <a
                href={facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-sky-600 text-slate-200 hover:text-white transition-colors"
              >
                Facebook
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-sky-600 text-slate-200 hover:text-white transition-colors"
              >
                Telegram
              </a>
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-sky-600 text-slate-200 hover:text-white transition-colors"
              >
                YouTube
              </a>
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-sky-600 text-slate-200 hover:text-white transition-colors"
              >
                TikTok
              </a>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/programs"
                  className="hover:text-sky-400 transition-colors"
                >
                  Programs
                </Link>
              </li>
              <li>
                <Link
                  href="/subjects"
                  className="hover:text-sky-400 transition-colors"
                >
                  Subjects
                </Link>
              </li>
              <li>
                <Link
                  href="/tutors"
                  className="hover:text-sky-400 transition-colors"
                >
                  Our Tutors
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about"
                  className="hover:text-sky-400 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/activities"
                  className="hover:text-sky-400 transition-colors"
                >
                  Activities
                </Link>
              </li>
              <li>
                <Link
                  href="/activities#contact"
                  className="hover:text-sky-400 transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/login"
                  className="hover:text-sky-400 transition-colors"
                >
                  Log in
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="hover:text-sky-400 transition-colors"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/consultation"
                  className="hover:text-sky-400 transition-colors"
                >
                  Free Consultation
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} Technoverse Myanmar. All rights reserved.
          </div>
          <div className="text-sky-400/80 font-medium">English • Myanmar</div>
        </div>
      </div>
    </footer>
  );
}
