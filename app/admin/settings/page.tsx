"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { FormSelect } from "@/components/shared/CustomSelect";

const SETTINGS_STORAGE_KEY = "srs_admin_settings_v1";

interface AdminSettingsState {
  displayName: string;
  currency: string;
  timezone: string;
  language: string;
  consultationDuration: string;
  notifyConsultations: boolean;
  notifyPayments: boolean;
  paymentMethods: {
    KBZPay: boolean;
    "CB Pay": boolean;
    "AYA Pay": boolean;
    "Wave Pay": boolean;
    "Bank Transfer": boolean;
  };
}

const DEFAULT_SETTINGS: AdminSettingsState = {
  displayName: "Fun and Learn",
  currency: "USD",
  timezone: "Asia/Yangon",
  language: "English",
  consultationDuration: "30 minutes",
  notifyConsultations: true,
  notifyPayments: true,
  paymentMethods: {
    KBZPay: true,
    "CB Pay": true,
    "AYA Pay": true,
    "Wave Pay": true,
    "Bank Transfer": true,
  },
};

const PAYMENT_METHOD_KEYS: Array<keyof AdminSettingsState["paymentMethods"]> = [
  "KBZPay",
  "CB Pay",
  "AYA Pay",
  "Wave Pay",
  "Bank Transfer",
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettingsState>(DEFAULT_SETTINGS);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AdminSettingsState>;
        setSettings((prev) => ({
          ...prev,
          ...parsed,
          paymentMethods: {
            ...prev.paymentMethods,
            ...(parsed.paymentMethods || {}),
          },
        }));
      }
    } catch {
      // ignore invalid stored config
    }
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      showNotice("Settings saved.");
    } catch {
      showNotice("Failed to save settings.");
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch {
      // ignore
    }
    showNotice("Settings reset to defaults.");
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Settings
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Organization & Localization + Consultation */}
        <div className="lg:col-span-7 space-y-5">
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
                    setSettings({ ...settings, displayName: e.target.value })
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
                  onChange={(val) => setSettings({ ...settings, currency: val })}
                  options={[
                    { value: "USD", label: "USD - US Dollar" },
                    { value: "MMK", label: "MMK - Myanmar Kyat" },
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Default timezone
                </label>
                <FormSelect
                  value={settings.timezone}
                  onChange={(val) => setSettings({ ...settings, timezone: val })}
                  options={[
                    { value: "Asia/Yangon", label: "Asia/Yangon (UTC+6:30)" },
                    { value: "Asia/Bangkok", label: "Asia/Bangkok (UTC+7:00)" },
                    { value: "UTC", label: "UTC (UTC+0:00)" },
                  ]}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Default language
                </label>
                <FormSelect
                  value={settings.language}
                  onChange={(val) => setSettings({ ...settings, language: val })}
                  options={[
                    { value: "English", label: "English" },
                    { value: "Myanmar", label: "Myanmar (Burmese)" },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#0B1E2B]">
              Consultations &amp; alerts
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  Default consultation duration
                </label>
                <FormSelect
                  value={settings.consultationDuration}
                  onChange={(val) =>
                    setSettings({ ...settings, consultationDuration: val })
                  }
                  options={[
                    { value: "30 minutes", label: "30 minutes" },
                    { value: "45 minutes", label: "45 minutes" },
                    { value: "60 minutes", label: "60 minutes" },
                  ]}
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-slate-800">
                    Consultation request notifications
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Show new consultation bookings in the admin notification bell.
                  </div>
                </div>
                <Switch
                  checked={settings.notifyConsultations}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, notifyConsultations: checked })
                  }
                  className="data-checked:bg-[#0A5C4C]"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-slate-800">
                    Pending payment notifications
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Show unapproved enrollment payment slips in the admin notification bell.
                  </div>
                </div>
                <Switch
                  checked={settings.notifyPayments}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, notifyPayments: checked })
                  }
                  className="data-checked:bg-[#0A5C4C]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Active Payment Methods */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-[#0B1E2B]">
                Payment methods
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Supported transfer methods for tuition enrollment slips.
              </p>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {PAYMENT_METHOD_KEYS.map((method) => (
                <div
                  key={method}
                  className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                >
                  <span className="font-bold text-slate-800">{method}</span>
                  <Switch
                    checked={settings.paymentMethods[method]}
                    onCheckedChange={(checked) =>
                      setSettings({
                        ...settings,
                        paymentMethods: {
                          ...settings.paymentMethods,
                          [method]: checked,
                        },
                      })
                    }
                    className="data-checked:bg-[#0A5C4C]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
