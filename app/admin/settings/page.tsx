"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  DEFAULT_ADMIN_SETTINGS,
  SETTINGS_STORAGE_KEY,
  type AdminPaymentMethodKey,
  type AdminSettingsState,
} from "@/constants/admin/settings";
import { SettingsHeader } from "./(components)/Header";
import { OrganizationSettingsCard } from "./(components)/OrganizationSettingsCard";
import { ConsultationSettingsCard } from "./(components)/ConsultationSettingsCard";
import { PaymentMethodsCard } from "./(components)/PaymentMethodsCard";

function loadStoredAdminSettings(): AdminSettingsState {
  if (typeof window === "undefined") return DEFAULT_ADMIN_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdminSettingsState>;
      return {
        ...DEFAULT_ADMIN_SETTINGS,
        ...parsed,
        paymentMethods: {
          ...DEFAULT_ADMIN_SETTINGS.paymentMethods,
          ...(parsed.paymentMethods || {}),
        },
      };
    }
  } catch {
    // ignore invalid stored config
  }
  return DEFAULT_ADMIN_SETTINGS;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettingsState>(
    loadStoredAdminSettings
  );
  const [notice, setNotice] = useState<string | null>(null);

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
    setSettings(DEFAULT_ADMIN_SETTINGS);
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch {
      // ignore
    }
    showNotice("Settings reset to defaults.");
  };

  const handleTogglePaymentMethod = (
    method: AdminPaymentMethodKey,
    checked: boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      paymentMethods: {
        ...prev.paymentMethods,
        [method]: checked,
      },
    }));
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <SettingsHeader onReset={handleReset} onSave={handleSave} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <OrganizationSettingsCard
            settings={settings}
            onChange={setSettings}
          />
          <ConsultationSettingsCard
            settings={settings}
            onChange={setSettings}
          />
        </div>

        <div className="lg:col-span-5">
          <PaymentMethodsCard
            settings={settings}
            onToggleMethod={handleTogglePaymentMethod}
          />
        </div>
      </div>
    </div>
  );
}
