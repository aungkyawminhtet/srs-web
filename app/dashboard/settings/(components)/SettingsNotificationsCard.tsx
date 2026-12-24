"use client";

import React from "react";
import { Switch } from "@/components/ui/switch";
import {
  NOTIFICATION_PREFERENCE_ITEMS,
  STUDENT_SETTINGS_COPY,
  type NotificationPreferenceMeta,
} from "@/constants/dashboard/settings";

interface SettingsNotificationsCardProps {
  values: Record<NotificationPreferenceMeta["key"], boolean>;
  onToggle: (key: NotificationPreferenceMeta["key"], checked: boolean) => void;
}

export function SettingsNotificationsCard({
  values,
  onToggle,
}: SettingsNotificationsCardProps) {
  return (
    <div className="lg:col-span-12 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
      <h2 className="text-base font-bold text-slate-900 font-display">
        {STUDENT_SETTINGS_COPY.notificationsSectionTitle}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {NOTIFICATION_PREFERENCE_ITEMS.map((item) => (
          <div
            key={item.key}
            className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
          >
            <div>
              <div className="font-bold text-slate-900">{item.title}</div>
              <div className="text-[11px] text-slate-500">
                {item.description}
              </div>
            </div>
            <Switch
              checked={values[item.key]}
              onCheckedChange={(checked) => onToggle(item.key, checked)}
              className="data-checked:bg-[#0A5C4C]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
