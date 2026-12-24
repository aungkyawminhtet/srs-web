"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { SiteContactInfo } from "@/lib/api/types";

interface SiteContactFormProps {
  isLoading: boolean;
  contactForm: SiteContactInfo;
  onChange: (next: SiteContactInfo) => void;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function SiteContactForm({
  isLoading,
  contactForm,
  onChange,
  isSaving,
  onSubmit,
}: SiteContactFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 max-w-3xl space-y-5"
    >
      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                Support Email
              </label>
              <input
                type="email"
                required
                value={contactForm.email}
                onChange={(e) =>
                  onChange({ ...contactForm, email: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={contactForm.phone}
                onChange={(e) =>
                  onChange({ ...contactForm, phone: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                Address / Location
              </label>
              <input
                type="text"
                value={contactForm.address}
                onChange={(e) =>
                  onChange({ ...contactForm, address: e.target.value })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                Office Hours
              </label>
              <input
                type="text"
                value={contactForm.officeHours}
                onChange={(e) =>
                  onChange({
                    ...contactForm,
                    officeHours: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                Facebook URL (optional)
              </label>
              <input
                type="url"
                placeholder="https://facebook.com/..."
                value={contactForm.facebookUrl || ""}
                onChange={(e) =>
                  onChange({
                    ...contactForm,
                    facebookUrl: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">
                Telegram URL (optional)
              </label>
              <input
                type="url"
                placeholder="https://t.me/..."
                value={contactForm.telegramUrl || ""}
                onChange={(e) =>
                  onChange({
                    ...contactForm,
                    telegramUrl: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-bold text-slate-700 block mb-1.5">
              Contact Intro Note
            </label>
            <textarea
              rows={3}
              value={contactForm.note || ""}
              onChange={(e) =>
                onChange({ ...contactForm, note: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Contact Info</span>
            </button>
          </div>
        </>
      )}
    </form>
  );
}
