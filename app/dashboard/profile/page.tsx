"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Mail,
  Phone,
  GraduationCap,
  Lock,
} from "lucide-react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { useProfileQuery, useUpdateProfileMutation } from "@/hooks/api";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FormSelect } from "@/components/shared/CustomSelect";

const GRADE_OPTIONS = [
  "Grade 3 - 5 (Elementary)",
  "Grade 6 - 8 (Middle School)",
  "Grade 9 - 10 (High School)",
  "Grade 11 - 12 (Advanced)",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
  "College Pathway",
];

export default function StudentProfileDetailPage() {
  const [hasToken, setHasToken] = useState(false);
  const { data: profile, isLoading } = useProfileQuery(hasToken);
  const updateProfile = useUpdateProfileMutation();

  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState("Grade 9 - 10 (High School)");
  const [avatar, setAvatar] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [copiedId, setCopiedId] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredAuth();
    setHasToken(Boolean(getAuthToken()));
    if (stored) {
      setStudentId(stored.studentId || "");
      setName(stored.name || "");
      setEmail(stored.email || "");
      setPhone(stored.phone || "");
      if (stored.grade) setGrade(stored.grade);
      if (stored.avatar) setAvatar(stored.avatar);
    }
  }, []);

  useEffect(() => {
    if (!profile) return;
    setStudentId(profile.studentId || "");
    setName(profile.name || "");
    setEmail(profile.email || "");
    setPhone(profile.phone || "");
    if (profile.grade) setGrade(profile.grade);
    setAvatar(profile.avatar || "");
  }, [profile]);

  const handleCopyId = () => {
    if (!studentId) return;
    navigator.clipboard.writeText(studentId).catch(() => {});
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Full name is required.");
      return;
    }

    if (!email.trim()) {
      setErrorMsg("Email address is required.");
      return;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        setErrorMsg("New password must be at least 6 characters.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg("New password and confirmation do not match.");
        return;
      }
    }

    try {
      const updated = await updateProfile.mutateAsync({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        grade,
        avatar,
        ...(newPassword ? { password: newPassword } : {}),
      });

      if (updated.studentId) {
        setStudentId(updated.studentId);
      }
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMsg("Profile details saved to database.");
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update profile.");
    }
  };

  if (isLoading && !name) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-4 h-80 rounded-3xl" />
          <Skeleton className="lg:col-span-8 h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          My profile
        </h1>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Card: Photo Upload + Student Identity */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
          <ImageUploadField
            label="Profile Photo"
            value={avatar}
            onChange={(url) => setAvatar(url)}
            folder="students"
            aspectRatio="circle"
            helperText="Optional. Upload or change your student photo anytime."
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
                    onClick={handleCopyId}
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
              <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200">
                Student Account
              </Badge>
              {grade && (
                <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">
                  {grade}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Right Card: Editable Details & Password */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-6">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 font-display">
              Personal Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Student ID
                </label>
                <input
                  type="text"
                  readOnly
                  value={studentId || "Assigned automatically"}
                  className="w-full px-3.5 py-2.5 bg-slate-100/80 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono font-bold text-[#0A5C4C] dark:text-emerald-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+95 9 123456789"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Grade / Academic Level
              </label>
              <FormSelect
                value={grade}
                onChange={setGrade}
                options={GRADE_OPTIONS.map((g) => ({ value: g, label: g }))}
              />
            </div>
          </div>

          {/* Optional Password Update */}
          <div className="pt-5 border-t border-slate-100 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0A5C4C]" />
              <h3 className="text-sm font-bold text-slate-900 font-display">
                Change Password (Optional)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Leave blank to keep current"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="px-6 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {updateProfile.isPending ? "Saving Changes..." : "Save Profile Changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
