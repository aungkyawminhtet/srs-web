import React from "react";
import { Lock, Mail, Phone } from "lucide-react";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { Badge } from "@/components/ui/badge";
import { INSTRUCTOR_PROFILE_COPY } from "@/constants/instructor/profile";

interface InstructorAccountFormProps {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  newPassword: string;
  isSaving: boolean;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onAvatarChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function InstructorAccountForm({
  name,
  email,
  phone,
  avatar,
  newPassword,
  isSaving,
  onNameChange,
  onEmailChange,
  onPhoneChange,
  onAvatarChange,
  onPasswordChange,
  onSubmit,
}: InstructorAccountFormProps) {
  const copy = INSTRUCTOR_PROFILE_COPY;
  return (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <ImageUploadField
          label={copy.photoLabel}
          value={avatar}
          onChange={(url) => onAvatarChange(url)}
          folder={copy.photoFolder}
          aspectRatio="circle"
          helperText={copy.photoHelperText}
        />
        <div className="pt-3 border-t border-slate-100">
          <Badge
            variant="outline"
            className="bg-emerald-50 text-emerald-800 border-emerald-200"
          >
            {copy.accountBadgeLabel}
          </Badge>
        </div>
      </div>

      <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            {copy.fullNameLabel}
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={copy.fullNamePlaceholder}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              {copy.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder={copy.emailPlaceholder}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              {copy.phoneLabel}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => onPhoneChange(e.target.value)}
                placeholder={copy.phonePlaceholder}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            {copy.passwordLabel}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder={copy.passwordPlaceholder}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="pt-3 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            {isSaving ? copy.savingAccountLabel : copy.saveAccountLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
