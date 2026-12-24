"use client";

import React, { useEffect, useState } from "react";
import { getStoredAuth } from "@/lib/api/client";
import type {
  AppLocale,
  AppTheme,
} from "@/components/shared/HeaderPreferencesAndProfile";
import {
  DEFAULT_STUDENT_NAME,
  DEFAULT_STUDENT_SETTINGS,
  type NotificationPreferenceMeta,
} from "@/constants/dashboard/settings";
import { SettingsHeader } from "./(components)/SettingsHeader";
import { SettingsAccountCard } from "./(components)/SettingsAccountCard";
import { SettingsAppearanceCard } from "./(components)/SettingsAppearanceCard";
import { SettingsNotificationsCard } from "./(components)/SettingsNotificationsCard";

export default function SettingsPage() {
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState(DEFAULT_STUDENT_NAME);
  const [studentEmail, setStudentEmail] = useState("");

  const [locale, setLocale] = useState<AppLocale>(
    DEFAULT_STUDENT_SETTINGS.locale
  );
  const [theme, setTheme] = useState<AppTheme>(DEFAULT_STUDENT_SETTINGS.theme);
  const [reminders, setReminders] = useState(
    DEFAULT_STUDENT_SETTINGS.reminders
  );
  const [messages, setMessages] = useState(DEFAULT_STUDENT_SETTINGS.messages);
  const [weeklyProgress, setWeeklyProgress] = useState(
    DEFAULT_STUDENT_SETTINGS.weeklyProgress
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const sync = () => {
      const stored = getStoredAuth();
      if (stored) {
        setStudentId(stored.studentId || "");
        setStudentName(stored.name || DEFAULT_STUDENT_NAME);
        setStudentEmail(stored.email || "");
      }
      const savedLocale =
        (localStorage.getItem("app_locale") as AppLocale) ||
        DEFAULT_STUDENT_SETTINGS.locale;
      const savedTheme =
        (localStorage.getItem("app_theme") as AppTheme) ||
        DEFAULT_STUDENT_SETTINGS.theme;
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

  const handleNotificationToggle = (
    key: NotificationPreferenceMeta["key"],
    checked: boolean
  ) => {
    if (key === "reminders") setReminders(checked);
    if (key === "messages") setMessages(checked);
    if (key === "weeklyProgress") setWeeklyProgress(checked);
  };

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <SettingsHeader savedNotice={savedNotice} onSave={handleSave} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SettingsAccountCard
          studentId={studentId}
          studentName={studentName}
          studentEmail={studentEmail}
        />

        <SettingsAppearanceCard
          locale={locale}
          onUpdateLocale={updateLocale}
          theme={theme}
          onUpdateTheme={updateTheme}
        />

        <SettingsNotificationsCard
          values={{ reminders, messages, weeklyProgress }}
          onToggle={handleNotificationToggle}
        />
      </div>
    </div>
  );
}
