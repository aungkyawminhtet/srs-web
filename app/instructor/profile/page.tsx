"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  Lock,
  Clock,
  Sparkles,
  Plus,
  Trash2,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import {
  useProfileQuery,
  useUpdateProfileMutation,
  useMyTutorProfileQuery,
  useUpdateMyTutorProfileMutation,
} from "@/hooks/api";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { Badge } from "@/components/ui/badge";

export default function InstructorProfilePage() {
  const [hasToken, setHasToken] = useState(false);
  const { data: profile } = useProfileQuery(hasToken);
  const updateProfile = useUpdateProfileMutation();

  const { data: tutorProfile } = useMyTutorProfileQuery(hasToken);
  const updateTutorProfile = useUpdateMyTutorProfileMutation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Public Tutor Detail Page controls
  const [bio, setBio] = useState("");
  const [availability, setAvailability] = useState<string[]>([]);
  const [sessionIncludes, setSessionIncludes] = useState<string[]>([]);

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredAuth();
    setHasToken(Boolean(getAuthToken()));
    if (stored) {
      setName(stored.name || "");
      setEmail(stored.email || "");
      setPhone(stored.phone || "");
      setAvatar(stored.avatar || "");
    }
  }, []);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name || "");
    setEmail(profile.email || "");
    setPhone(profile.phone || "");
    setAvatar(profile.avatar || "");
  }, [profile]);

  useEffect(() => {
    if (!tutorProfile) return;
    setBio(tutorProfile.bio || "");
    setAvailability(tutorProfile.availability ? [...tutorProfile.availability] : []);
    setSessionIncludes(
      tutorProfile.sessionIncludes ? [...tutorProfile.sessionIncludes] : []
    );
  }, [tutorProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      await updateProfile.mutateAsync({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        avatar,
        ...(newPassword.length >= 6 ? { password: newPassword } : {}),
      });
      setNewPassword("");
      setSuccessMsg("Instructor account updated.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update profile.");
    }
  };

  const handlePublicProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      await updateTutorProfile.mutateAsync({
        bio: bio.trim(),
        availability: availability.map((s) => s.trim()).filter(Boolean),
        sessionIncludes: sessionIncludes.map((s) => s.trim()).filter(Boolean),
      });
      setSuccessMsg("Public tutor page availability & highlights updated.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update public tutor settings.");
    }
  };

  const firstName = (name || tutorProfile?.name || "Tutor").split(" ")[0];

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          My profile
        </h1>
        {tutorProfile?._id && (
          <Link
            href={`/tutors/${tutorProfile._id}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-sky-700 transition-colors"
          >
            <span>View Public Tutor Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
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

      {/* Account Settings Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <ImageUploadField
            label="Instructor Photo"
            value={avatar}
            onChange={(url) => setAvatar(url)}
            folder="instructors"
            aspectRatio="circle"
            helperText="Upload or update your profile photo."
          />
          <div className="pt-3 border-t border-slate-100">
            <Badge
              variant="outline"
              className="bg-emerald-50 text-emerald-800 border-emerald-200"
            >
              Instructor Account
            </Badge>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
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
                  placeholder="Enter phone number"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              New Password (Optional)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters to change"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end">
            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="px-6 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {updateProfile.isPending ? "Saving..." : "Save Account"}
            </button>
          </div>
        </div>
      </form>

      {/* Public Tutor Detail Page Controls: Typical Availability & Learn With {Name} */}
      {tutorProfile && (
        <form
          onSubmit={handlePublicProfileSave}
          className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#0B1E2B] font-display">
                Public Tutor Page Settings
              </h2>
              <p className="text-xs text-slate-500">
                Manage your mentor bio and &quot;Typical availability&quot; schedule shown on your public profile.
              </p>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Mentor Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Enter mentor bio"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Typical Availability */}
          <div className="space-y-3 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Typical Availability
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAvailability([...availability, ""])}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slot</span>
              </button>
            </div>

            {availability.length === 0 ? (
              <p className="text-xs text-slate-400">
                No weekly slots added yet. Click &quot;Add Slot&quot; to publish your teaching schedule.
              </p>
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
                        setAvailability(next);
                      }}
                      placeholder="Enter availability slot"
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAvailability(availability.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Remove slot"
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
              disabled={updateTutorProfile.isPending}
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {updateTutorProfile.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              <span>Save Public Page Settings</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
