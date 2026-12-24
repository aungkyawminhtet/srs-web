"use client";

import React from "react";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  SETTINGS_CURRENCY_OPTIONS,
  SETTINGS_LANGUAGE_OPTIONS,
  SETTINGS_TIMEZONE_OPTIONS,
  type AdminSettingsState,
} from "@/constants/admin/settings";

interface OrganizationSettingsCardProps {
  settings: AdminSettingsState;
  onChange: (next: AdminSettingsState) => void;
}

export function OrganizationSettingsCard({
  settings,
  onChange,
}: OrganizationSettingsCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
      <h2 className="text-sm font-bold text-[#0B1E2B]">
        Organization &amp; localization
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
            Display name
          </label>
          <input
            type="text"
            value={settings.displayName}
            onChange={(e) =>
              onChange({ ...settings, displayName: e.target.value })
            }
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
            Default currency
          </label>
          <FormSelect
            value={settings.currency}
            onChange={(val) => onChange({ ...settings, currency: val })}
            options={SETTINGS_CURRENCY_OPTIONS}
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
            Default timezone
          </label>
          <FormSelect
            value={settings.timezone}
            onChange={(val) => onChange({ ...settings, timezone: val })}
            options={SETTINGS_TIMEZONE_OPTIONS}
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
            Default language
          </label>
          <FormSelect
            value={settings.language}
            onChange={(val) => onChange({ ...settings, language: val })}
            options={SETTINGS_LANGUAGE_OPTIONS}
          />
        </div>
      </div>
    </div>
  );
}
