"use client";

import React from "react";
import { Switch } from "@/components/ui/switch";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  SETTINGS_DURATION_OPTIONS,
  type AdminSettingsState,
} from "@/constants/admin/settings";

interface ConsultationSettingsCardProps {
  settings: AdminSettingsState;
  onChange: (next: AdminSettingsState) => void;
}

export function ConsultationSettingsCard({
  settings,
  onChange,
}: ConsultationSettingsCardProps) {
  return (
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
              onChange({ ...settings, consultationDuration: val })
            }
            options={SETTINGS_DURATION_OPTIONS}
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
              onChange({ ...settings, notifyConsultations: checked })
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
              Show unapproved enrollment payment slips in the admin notification
              bell.
            </div>
          </div>
          <Switch
            checked={settings.notifyPayments}
            onCheckedChange={(checked) =>
              onChange({ ...settings, notifyPayments: checked })
            }
            className="data-checked:bg-[#0A5C4C]"
          />
        </div>
      </div>
    </div>
  );
}
