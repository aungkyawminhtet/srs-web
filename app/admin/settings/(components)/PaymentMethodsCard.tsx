"use client";

import React from "react";
import { Switch } from "@/components/ui/switch";
import {
  PAYMENT_METHOD_KEYS,
  type AdminPaymentMethodKey,
  type AdminSettingsState,
} from "@/constants/admin/settings";

interface PaymentMethodsCardProps {
  settings: AdminSettingsState;
  onToggleMethod: (method: AdminPaymentMethodKey, checked: boolean) => void;
}

export function PaymentMethodsCard({
  settings,
  onToggleMethod,
}: PaymentMethodsCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
      <div>
        <h2 className="text-sm font-bold text-[#0B1E2B]">Payment methods</h2>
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
              onCheckedChange={(checked) => onToggleMethod(method, checked)}
              className="data-checked:bg-[#0A5C4C]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
