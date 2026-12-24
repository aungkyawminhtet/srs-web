"use client";

import React from "react";
import { Check, Copy } from "lucide-react";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { Badge } from "@/components/ui/badge";
import { STUDENT_PROFILE_COPY } from "@/constants/dashboard/profile";

interface StudentIdentityCardProps {
  avatar: string;
  onAvatarChange: (url: string) => void;
  studentId: string;
  copiedId: boolean;
  onCopyId: () => void;
  grade: string;
}

export function StudentIdentityCard({
  avatar,
  onAvatarChange,
  studentId,
  copiedId,
  onCopyId,
  grade,
}: StudentIdentityCardProps) {
  return (
    <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
      <ImageUploadField
        label={STUDENT_PROFILE_COPY.photoLabel}
        value={avatar}
        onChange={onAvatarChange}
        folder={STUDENT_PROFILE_COPY.photoFolder}
        aspectRatio="circle"
        helperText={STUDENT_PROFILE_COPY.photoHelperText}
      />

      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Student ID
          </span>
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="font-mono font-bold text-sm text-[#0A5C4C] dark:text-emerald-400">
              {studentId || "Generating..."}
            </span>
            {studentId && (
              <button
                type="button"
                onClick={onCopyId}
                className="p-1.5 rounded-lg hover:bg-white text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                title="Copy Student ID"
              >
                {copiedId ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-800 border-emerald-200"
          >
            {STUDENT_PROFILE_COPY.accountBadge}
          </Badge>
          {grade && (
            <Badge
              variant="outline"
              className="bg-slate-50 text-slate-700 border-slate-200"
            >
              {grade}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
