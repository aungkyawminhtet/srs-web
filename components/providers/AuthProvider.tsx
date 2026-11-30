"use client";

import React, { useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { purgeUnrelatedLocalStorage, getStoredAuth } from "@/lib/api/client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // 1. Clean up alien localhost keys from previous projects
    purgeUnrelatedLocalStorage();
    // 2. Enforce 1-day limit on active session
    getStoredAuth();
    // 3. Restore saved Night Mode & Locale (EN default, MM secondary)
    try {
      const savedTheme = localStorage.getItem("app_theme");
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      const savedLocale = localStorage.getItem("app_locale") || "en";
      document.documentElement.dataset.locale = savedLocale;
    } catch {}
  }, []);

  return (
    <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
      {children}
    </SessionProvider>
  );
}
