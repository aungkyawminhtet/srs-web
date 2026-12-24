import React from "react";
import { Clock, Loader2, Plus, Trash2 } from "lucide-react";
import {
  INSTRUCTOR_PROFILE_COPY,
  INSTRUCTOR_PROFILE_EXTRA_COPY,
} from "@/constants/instructor/profile";

interface InstructorPublicSettingsFormProps {
  bio: string;
  availability: string[];
  isSaving: boolean;
  onBioChange: (value: string) => void;
  onAvailabilityChange: (value: string[]) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function InstructorPublicSettingsForm({
  bio,
  availability,
  isSaving,
  onBioChange,
  onAvailabilityChange,
  onSubmit,
}: InstructorPublicSettingsFormProps) {
  const copy = INSTRUCTOR_PROFILE_COPY;
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[#0B1E2B] font-display">
            {copy.publicSettingsHeading}
          </h2>
          <p className="text-xs text-slate-500">
            {copy.publicSettingsDescription}
          </p>
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          {copy.bioLabel}
        </label>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => onBioChange(e.target.value)}
          placeholder={copy.bioPlaceholder}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
        />
      </div>

      <div className="space-y-3 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              {copy.availabilityHeading}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onAvailabilityChange([...availability, ""])}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{copy.addSlotLabel}</span>
          </button>
        </div>

        {availability.length === 0 ? (
          <p className="text-xs text-slate-400">{copy.emptyAvailabilityText}</p>
        ) : (
          <div className="space-y-2">
            {availability.map((slot, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={slot}
                  onChange={(e) => {
                    const next = [...availability];
                    next[idx] = e.target.value;
                    onAvailabilityChange(next);
                  }}
                  placeholder={copy.slotPlaceholder}
                  className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    onAvailabilityChange(availability.filter((_, i) => i !== idx))
                  }
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                  title={INSTRUCTOR_PROFILE_EXTRA_COPY.removeSlotTitle}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{copy.savePublicSettingsLabel}</span>
        </button>
      </div>
    </form>
  );
}
