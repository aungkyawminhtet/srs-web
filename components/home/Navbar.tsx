"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, BookOpen, ArrowUpRight } from "lucide-react";
import { LocaleAndThemeControls } from "@/components/shared/HeaderPreferencesAndProfile";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Programs", href: "/programs" },
  { label: "Subjects", href: "/subjects" },
  { label: "Our tutors", href: "/tutors" },
  { label: "Activities", href: "/activities" },
  { label: "About us", href: "/about" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-[#0b141d]/85 backdrop-blur-xl border-b border-sky-100/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ rotate: -6, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 360, damping: 20 }}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-sm shadow-sky-500/25"
            >
              <BookOpen className="w-5 h-5" />
            </motion.div>
            <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white font-display">
              fun &amp; learn
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1.5 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 rounded-full transition-all duration-200 ${
                    active
                      ? "bg-sky-100/90 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-bold border border-sky-200/80 dark:border-sky-400/25"
                      : "border border-transparent hover:bg-sky-50/80 dark:hover:bg-slate-800/60 hover:text-sky-600 dark:hover:text-sky-300"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <LocaleAndThemeControls />
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />
            <Link
              href="/login"
              className="text-[14px] font-semibold text-slate-700 dark:text-slate-200 hover:text-sky-600 px-3 py-2 transition-colors"
            >
              Log in
            </Link>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/consultation"
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-[14px] font-bold px-5 py-2.5 rounded-full shadow-md shadow-sky-500/20 transition-all group"
              >
                <span>Free consultation</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </motion.div>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-1">
            <LocaleAndThemeControls />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:text-sky-600 hover:bg-sky-50 transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="lg:hidden overflow-hidden bg-white/95 dark:bg-[#0b141d]/95 backdrop-blur-xl border-b border-sky-100 dark:border-slate-800"
          >
            <div className="px-6 py-5 space-y-4">
              <nav className="flex flex-col space-y-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-3.5 py-2.5 rounded-xl transition-colors ${
                        active
                          ? "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-bold"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-full hover:bg-slate-50 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/consultation"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-bold text-white bg-gradient-to-r from-sky-500 to-blue-600 rounded-full shadow-sm"
                >
                  Free consultation
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
