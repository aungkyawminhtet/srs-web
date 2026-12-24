"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  REGISTER_COPY,
  REGISTER_GRADE_OPTIONS,
  REGISTER_TRUST_BADGES,
} from "@/constants/auth";

interface RegisterFormCardProps {
  name: string;
  email: string;
  phone: string;
  grade: string;
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  showConfirmPassword: boolean;
  agreeTerms: boolean;
  loading: boolean;
  googleLoading: boolean;
  errorMessage: string;
  successMessage: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onGradeChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onToggleShowConfirmPassword: () => void;
  onAgreeTermsChange: (checked: boolean) => void;
  onGoogleRegister: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function RegisterFormCard({
  name,
  email,
  phone,
  grade,
  password,
  confirmPassword,
  showPassword,
  showConfirmPassword,
  agreeTerms,
  loading,
  googleLoading,
  errorMessage,
  successMessage,
  onNameChange,
  onEmailChange,
  onPhoneChange,
  onGradeChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onToggleShowPassword,
  onToggleShowConfirmPassword,
  onAgreeTermsChange,
  onGoogleRegister,
  onSubmit,
}: RegisterFormCardProps) {
  return (
    <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-lg px-4 sm:px-0">
      <div className="bg-white py-7 px-6 sm:px-9 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/40">
        {/* Alerts */}
        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 1. Google OAuth Direct Button */}
        <button
          type="button"
          onClick={onGoogleRegister}
          disabled={googleLoading || loading}
          className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 shadow-2xs hover:shadow transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.04 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
            />
          </svg>
          <span>
            {googleLoading
              ? REGISTER_COPY.googleLoadingLabel
              : REGISTER_COPY.googleIdleLabel}
          </span>
        </button>

        {/* Divider */}
        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200/80" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
            <span className="bg-white px-3">{REGISTER_COPY.dividerLabel}</span>
          </div>
        </div>

        {/* 2. Registration Form */}
        <form onSubmit={onSubmit} className="space-y-3.5">
          {/* Full Name */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              {REGISTER_COPY.nameLabel} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder={REGISTER_COPY.namePlaceholder}
                className="w-full pl-10 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              {REGISTER_COPY.emailLabel}{" "}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder={REGISTER_COPY.emailPlaceholder}
                className="w-full pl-10 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
              />
            </div>
          </div>

          {/* Phone & Grade Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {REGISTER_COPY.phoneLabel}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => onPhoneChange(e.target.value)}
                  placeholder={REGISTER_COPY.phonePlaceholder}
                  className="w-full pl-10 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {REGISTER_COPY.gradeLabel}
              </label>
              <FormSelect
                value={grade}
                onChange={onGradeChange}
                options={REGISTER_GRADE_OPTIONS}
              />
            </div>
          </div>

          {/* Password & Confirm Password Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {REGISTER_COPY.passwordLabel}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  placeholder={REGISTER_COPY.passwordPlaceholder}
                  className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
                <button
                  type="button"
                  onClick={onToggleShowPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {REGISTER_COPY.confirmPasswordLabel}{" "}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => onConfirmPasswordChange(e.target.value)}
                  placeholder={REGISTER_COPY.confirmPasswordPlaceholder}
                  className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
                <button
                  type="button"
                  onClick={onToggleShowConfirmPassword}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Terms checkbox */}
          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => onAgreeTermsChange(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#0A5C4C] focus:ring-[#0A5C4C]"
              />
              <span className="text-[11px] text-slate-500 leading-relaxed">
                I agree to {REGISTER_COPY.termsBrandName}&apos;s{" "}
                <Link
                  href={REGISTER_COPY.termsHref}
                  className="text-[#0A5C4C] hover:underline font-semibold"
                >
                  {REGISTER_COPY.termsLabel}
                </Link>{" "}
                and{" "}
                <Link
                  href={REGISTER_COPY.privacyHref}
                  className="text-[#0A5C4C] hover:underline font-semibold"
                >
                  {REGISTER_COPY.privacyLabel}
                </Link>
                .
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full mt-3 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>
              {loading
                ? REGISTER_COPY.submitLoadingLabel
                : REGISTER_COPY.submitIdleLabel}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Trust Banner */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-4 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{REGISTER_TRUST_BADGES.encrypted}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>{REGISTER_TRUST_BADGES.consultation}</span>
          </div>
        </div>
      </div>

      {/* Bottom sign in link */}
      <p className="text-center text-xs text-slate-500 mt-5">
        {REGISTER_COPY.alreadyHaveAccountPrefix}{" "}
        <Link
          href={REGISTER_COPY.loginHref}
          className="font-bold text-[#0A5C4C] hover:underline"
        >
          {REGISTER_COPY.loginLinkLabel}
        </Link>
      </p>
    </div>
  );
}
