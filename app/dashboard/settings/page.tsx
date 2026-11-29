"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Globe2, Moon, Sun, User, ArrowRight } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getStoredAuth } from "@/lib/api/client";
import type { AppLocale, AppTheme } from "@/components/shared/HeaderPreferencesAndProfile";

export default function SettingsPage() {
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("Student");
  const [studentEmail, setStudentEmail] = useState("");

  const [locale, setLocale] = useState<AppLocale>("en");
  const [theme, setTheme] = useState<AppTheme>("light");
  const [reminders, setReminders] = useState(true);
  const [messages, setMessages] = useState(true);
  const [weeklyProgress, setWeeklyProgress] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const sync = () => {
      const stored = getStoredAuth();
      if (stored) {
        setStudentId(stored.studentId || "");
        setStudentName(stored.name || "Student");
        setStudentEmail(stored.email || "");
      }
      const savedLocale = (localStorage.getItem("app_locale") as AppLocale) || "en";
      const savedTheme = (localStorage.getItem("app_theme") as AppTheme) || "light";
      setLocale(savedLocale === "mm" ? "mm" : "en");
      setTheme(savedTheme === "dark" ? "dark" : "light");
    };

    sync();
    window.addEventListener("auth-session-updated", sync);
    window.addEventListener("app-preferences-changed", sync);
    return () => {
      window.removeEventListener("auth-session-updated", sync);
      window.removeEventListener("app-preferences-changed", sync);
    };
  }, []);

  const updateLocale = (next: AppLocale) => {
    setLocale(next);
    localStorage.setItem("app_locale", next);
    document.documentElement.dataset.locale = next;
    window.dispatchEvent(new Event("app-preferences-changed"));
  };

  const updateTheme = (next: AppTheme) => {
    setTheme(next);
    localStorage.setItem("app_theme", next);
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    window.dispatchEvent(new Event("app-preferences-changed"));
  };

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Settings
        </h1>
        <button
          type="button"
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
        >
          Save Preferences
        </button>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Preferences saved.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Account Overview Shortcut */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[#0A5C4C]" />
            <h2 className="text-base font-bold text-slate-900 font-display">
              Account &amp; Profile
            </h2>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4">
            <div className="space-y-0.5 min-w-0">
              {studentId && (
                <div className="text-xs font-bold font-mono text-[#0A5C4C] dark:text-emerald-400">
                  {studentId}
                </div>
              )}
              <div className="text-sm font-bold text-slate-900 truncate">{studentName}</div>
              {studentEmail && (
                <div className="text-xs text-slate-500 truncate">{studentEmail}</div>
              )}
            </div>

            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0A5C4C] hover:bg-emerald-50 shrink-0"
            >
              <span>Edit Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Language & Appearance */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5">
            <Globe2 className="w-4 h-4 text-[#0A5C4C]" />
            <h2 className="text-base font-bold text-slate-900 font-display">
              Language &amp; Appearance
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <div className="text-xs sm:text-sm font-bold text-slate-900">Language</div>
              <div className="text-[11px] text-slate-500">
                Default English (EN) · Myanmar (MM)
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-slate-50 text-xs font-bold">
              <button
                type="button"
                onClick={() => updateLocale("en")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  locale === "en"
                    ? "bg-[#0A5C4C] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                English (EN)
              </button>
              <button
                type="button"
                onClick={() => updateLocale("mm")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  locale === "mm"
                    ? "bg-[#0A5C4C] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Myanmar (MM)
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2.5">
              {theme === "dark" ? (
                <Moon className="w-4 h-4 text-amber-400" />
              ) : (
                <Sun className="w-4 h-4 text-slate-500" />
              )}
              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-900">Night Mode</div>
                <div className="text-[11px] text-slate-500">
                  Toggle between light and dark workspace theme
                </div>
              </div>
            </div>
            <Switch
              checked={theme === "dark"}
              onCheckedChange={(checked) => updateTheme(checked ? "dark" : "light")}
              className="data-checked:bg-[#0A5C4C]"
            />
          </div>
        </div>

        {/* Notifications */}
        <div className="lg:col-span-12 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 font-display">Notifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900">Lesson reminders</div>
                <div className="text-[11px] text-slate-500">24h &amp; 10m before class</div>
              </div>
              <Switch
                checked={reminders}
                onCheckedChange={setReminders}
                className="data-checked:bg-[#0A5C4C]"
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900">Tutor messages</div>
                <div className="text-[11px] text-slate-500">Direct chat alerts</div>
              </div>
              <Switch
                checked={messages}
                onCheckedChange={setMessages}
                className="data-checked:bg-[#0A5C4C]"
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900">Weekly progress</div>
                <div className="text-[11px] text-slate-500">Summary every Sunday</div>
              </div>
              <Switch
                checked={weeklyProgress}
                onCheckedChange={setWeeklyProgress}
                className="data-checked:bg-[#0A5C4C]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
