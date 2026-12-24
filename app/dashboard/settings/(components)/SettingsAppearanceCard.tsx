"use client";

import React from "react";
import { Globe2, Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import type {
  AppLocale,
  AppTheme,
} from "@/components/shared/HeaderPreferencesAndProfile";
import {
  SETTINGS_LOCALE_OPTIONS,
  STUDENT_SETTINGS_COPY,
} from "@/constants/dashboard/settings";

interface SettingsAppearanceCardProps {
  locale: AppLocale;
  onUpdateLocale: (locale: AppLocale) => void;
  theme: AppTheme;
  onUpdateTheme: (theme: AppTheme) => void;
}

export function SettingsAppearanceCard({
  locale,
  onUpdateLocale,
  theme,
  onUpdateTheme,
}: SettingsAppearanceCardProps) {
  return (
    <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
      <div className="flex items-center gap-2.5">
        <Globe2 className="w-4 h-4 text-[#0A5C4C]" />
        <h2 className="text-base font-bold text-slate-900 font-display">
          {STUDENT_SETTINGS_COPY.appearanceSectionTitle}
        </h2>
      </div>

      <div className="flex items-center justify-between gap-4 py-1">
        <div>
          <div className="text-xs sm:text-sm font-bold text-slate-900">
            {STUDENT_SETTINGS_COPY.languageLabel}
          </div>
          <div className="text-[11px] text-slate-500">
            {STUDENT_SETTINGS_COPY.languageHint}
          </div>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-slate-50 text-xs font-bold">
          {SETTINGS_LOCALE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onUpdateLocale(opt.value)}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                locale === opt.value
                  ? "bg-[#0A5C4C] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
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
            <div className="text-xs sm:text-sm font-bold text-slate-900">
              {STUDENT_SETTINGS_COPY.nightModeLabel}
            </div>
            <div className="text-[11px] text-slate-500">
              {STUDENT_SETTINGS_COPY.nightModeHint}
            </div>
          </div>
        </div>
        <Switch
          checked={theme === "dark"}
          onCheckedChange={(checked) =>
            onUpdateTheme(checked ? "dark" : "light")
          }
          className="data-checked:bg-[#0A5C4C]"
        />
      </div>
    </div>
  );
}
