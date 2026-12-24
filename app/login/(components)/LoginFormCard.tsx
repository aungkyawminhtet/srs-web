"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";
import { LOGIN_COPY } from "@/constants/auth";

interface LoginFormCardProps {
  email: string;
  password: string;
  showPassword: boolean;
  loading: boolean;
  googleLoading: boolean;
  errorMessage: string;
  successMessage: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onGoogleLogin: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LoginFormCard({
  email,
  password,
  showPassword,
  loading,
  googleLoading,
  errorMessage,
  successMessage,
  onEmailChange,
  onPasswordChange,
  onToggleShowPassword,
  onGoogleLogin,
  onSubmit,
}: LoginFormCardProps) {
  return (
    <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
      <div className="bg-white py-7 px-6 sm:px-9 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/40">
        {/* Alerts */}
        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 1. Google OAuth Direct Button */}
        <button
          type="button"
          onClick={onGoogleLogin}
          disabled={googleLoading || loading}
          className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 shadow-2xs hover:shadow transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
        >
          {/* Google G Multi-Color SVG */}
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
              ? LOGIN_COPY.googleLoadingLabel
              : LOGIN_COPY.googleIdleLabel}
          </span>
        </button>

        {/* Divider */}
        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200/80" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
            <span className="bg-white px-3">{LOGIN_COPY.dividerLabel}</span>
          </div>
        </div>

        {/* 2. Credentials Form */}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              {LOGIN_COPY.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder={LOGIN_COPY.emailPlaceholder}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                {LOGIN_COPY.passwordLabel}
              </label>
              <Link
                href={LOGIN_COPY.forgotPasswordHref}
                className="text-[11px] font-semibold text-[#0A5C4C] hover:underline"
              >
                {LOGIN_COPY.forgotPasswordLabel}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder={LOGIN_COPY.passwordPlaceholder}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
              />
              <button
                type="button"
                onClick={onToggleShowPassword}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>
              {loading
                ? LOGIN_COPY.submitLoadingLabel
                : LOGIN_COPY.submitIdleLabel}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Bottom register link */}
      <p className="text-center text-xs text-slate-500 mt-5">
        {LOGIN_COPY.noAccountPrefix}{" "}
        <Link
          href={LOGIN_COPY.registerHref}
          className="font-bold text-[#0A5C4C] hover:underline"
        >
          {LOGIN_COPY.registerLinkLabel}
        </Link>
      </p>
    </div>
  );
}
