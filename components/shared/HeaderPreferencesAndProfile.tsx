"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  Moon,
  Sun,
  ChevronDown,
  User,
  Settings,
  Globe,
  HelpCircle,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { getAuthToken, getStoredAuth, setStoredAuth } from "@/lib/api/client";
import type { UserSession } from "@/lib/api/types";
import { useProfileQuery } from "@/hooks/api";
import { getStaffRoleMeta, isAdminWorkspaceRole } from "@/lib/permissions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type AppLocale = "en" | "mm";
export type AppTheme = "light" | "dark";

export function LocaleAndThemeControls() {
  const [locale, setLocale] = useState<AppLocale>("en");
  const [theme, setTheme] = useState<AppTheme>("light");

  useEffect(() => {
    const syncPrefs = () => {
      const savedLocale = (localStorage.getItem("app_locale") as AppLocale) || "en";
      const savedTheme = (localStorage.getItem("app_theme") as AppTheme) || "light";
      setLocale(savedLocale === "mm" ? "mm" : "en");
      setTheme(savedTheme === "dark" ? "dark" : "light");
    };

    syncPrefs();
    window.addEventListener("app-preferences-changed", syncPrefs);
    return () => window.removeEventListener("app-preferences-changed", syncPrefs);
  }, []);

  const handleSelectLocale = (nextLocale: AppLocale) => {
    setLocale(nextLocale);
    localStorage.setItem("app_locale", nextLocale);
    document.documentElement.dataset.locale = nextLocale;
    window.dispatchEvent(new Event("app-preferences-changed"));
  };

  const handleToggleTheme = () => {
    const nextTheme: AppTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("app_theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    window.dispatchEvent(new Event("app-preferences-changed"));
  };

  return (
    <div className="flex items-center gap-2 sm:gap-2.5">
      {/* Localization Switcher: EN | MM (Default EN, Second MM) */}
      <div
        className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] select-none px-1"
        aria-label="Language selector"
      >
        <button
          type="button"
          onClick={() => handleSelectLocale("en")}
          className={`transition-colors cursor-pointer ${
            locale === "en"
              ? "font-bold text-[#0A5C4C] dark:text-emerald-400"
              : "font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          }`}
        >
          EN
        </button>
        <span className="text-slate-300 dark:text-slate-600 font-light">|</span>
        <button
          type="button"
          onClick={() => handleSelectLocale("mm")}
          className={`transition-colors cursor-pointer ${
            locale === "mm"
              ? "font-bold text-[#0A5C4C] dark:text-emerald-400"
              : "font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          }`}
          title="Myanmar (coming soon)"
        >
          MM
        </button>
      </div>

      {/* Night Mode Toggle Button */}
      <button
        type="button"
        onClick={handleToggleTheme}
        className="p-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to night mode"}
        title={theme === "dark" ? "Light mode" : "Night mode"}
      >
        {theme === "dark" ? (
          <Sun className="w-4 h-4 text-amber-400" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

interface HeaderPreferencesAndProfileProps {
  portal: "student" | "instructor" | "admin";
}

export function HeaderPreferencesAndProfile({
  portal,
}: HeaderPreferencesAndProfileProps) {
  const router = useRouter();
  const { data: nextAuthSession } = useSession();
  const [session, setSession] = useState<UserSession | null>(null);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const syncSession = () => {
      const stored = getStoredAuth();
      setSession(stored);
      setHasToken(Boolean(getAuthToken()));
    };

    syncSession();
    window.addEventListener("auth-session-updated", syncSession);
    window.addEventListener("storage", syncSession);
    return () => {
      window.removeEventListener("auth-session-updated", syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  const { data: liveProfile } = useProfileQuery(hasToken);

  const activeUser = liveProfile || session;
  const effectiveAdminRole =
    [liveProfile?.role, session?.role, nextAuthSession?.user?.role].find((r) =>
      isAdminWorkspaceRole(r)
    ) || "admin";

  const displayName =
    (portal === "admin" && !isAdminWorkspaceRole(activeUser?.role)
      ? nextAuthSession?.user?.name
      : activeUser?.name) ||
    (portal === "admin"
      ? "Administrator"
      : portal === "instructor"
      ? "Instructor"
      : "Student");
  const displayEmail =
    (portal === "admin" && !isAdminWorkspaceRole(activeUser?.role)
      ? nextAuthSession?.user?.email
      : activeUser?.email) || "";
  const displayAvatar = activeUser?.avatar || "";

  const displayId =
    portal === "student"
      ? activeUser?.studentId || "STU-PENDING"
      : portal === "instructor"
      ? activeUser?.studentId || "INSTRUCTOR"
      : getStaffRoleMeta(effectiveAdminRole).tag;

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const messagesHref =
    portal === "admin"
      ? "/admin/communications"
      : portal === "instructor"
      ? "/instructor/messages"
      : "/dashboard/messages";

  const profileHref =
    portal === "admin"
      ? "/admin/settings"
      : portal === "instructor"
      ? "/instructor/profile"
      : "/dashboard/profile";

  const settingsHref =
    portal === "admin"
      ? "/admin/settings"
      : portal === "instructor"
      ? "/instructor/profile"
      : "/dashboard/settings";

  const handleSignOut = async () => {
    setStoredAuth(null);
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
      {/* Mail / Messages Shortcut */}
      <Link
        href={messagesHref}
        className="relative p-2 rounded-full text-slate-500 hover:text-[#0A5C4C] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-emerald-400 dark:hover:bg-slate-800 transition-colors"
        aria-label="Messages"
        title="Messages"
      >
        <Mail className="w-4 h-4" />
      </Link>

      {/* EN | MM + Night Mode Toggle */}
      <LocaleAndThemeControls />

      {/* Vertical Divider matching reference design */}
      <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 hidden sm:block" />

      {/* User Avatar + Student ID + Full Name Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-2xl hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors cursor-pointer outline-none text-left"
            />
          }
        >
          <div className="w-9 h-9 rounded-full bg-[#EAF5F2] dark:bg-emerald-950 text-[#0A5C4C] dark:text-emerald-300 font-bold text-xs flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
            {displayAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displayAvatar}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials || "ST"}</span>
            )}
          </div>

          <div className="hidden sm:flex flex-col justify-center min-w-0">
            <span className="text-[12px] font-bold text-[#0A5C4C] dark:text-emerald-400 font-mono leading-tight tracking-tight truncate max-w-[160px]">
              {displayId}
            </span>
            <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate max-w-[175px]">
              {displayName}
            </span>
          </div>

          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="w-60 rounded-2xl p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2.5 py-2 space-y-0.5">
              <div className="text-[11px] font-bold font-mono text-[#0A5C4C] dark:text-emerald-400">
                {displayId}
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                {displayName}
              </div>
              {displayEmail && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal truncate">
                  {displayEmail}
                </div>
              )}
            </DropdownMenuLabel>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => router.push(profileHref)}
            className="rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <User className="w-4 h-4 text-slate-400" />
            <span>Profile Details</span>
          </DropdownMenuItem>

          {portal === "admin" && effectiveAdminRole === "admin" && (
            <DropdownMenuItem
              onClick={() => router.push("/admin/roles")}
              className="rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#0A5C4C]" />
              <span>Role Management</span>
            </DropdownMenuItem>
          )}

          {portal === "student" && (
            <DropdownMenuItem
              onClick={() => router.push(settingsHref)}
              className="rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Account Settings</span>
            </DropdownMenuItem>
          )}

          {portal === "student" && (
            <DropdownMenuItem
              onClick={() => router.push("/dashboard/help")}
              className="rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>Help &amp; Support</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            onClick={() => router.push("/")}
            className="rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Globe className="w-4 h-4 text-slate-400" />
            <span>Public Website</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            onClick={handleSignOut}
            className="rounded-xl px-2.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
