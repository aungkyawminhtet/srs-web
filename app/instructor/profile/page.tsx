"use client";

import React, { useEffect, useState } from "react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import {
  useProfileQuery,
  useUpdateProfileMutation,
  useMyTutorProfileQuery,
  useUpdateMyTutorProfileMutation,
} from "@/hooks/api";
import {
  INSTRUCTOR_PROFILE_COPY,
  INSTRUCTOR_PROFILE_EXTRA_COPY,
} from "@/constants/instructor/profile";
import { InstructorProfileHeader } from "./(components)/InstructorProfileHeader";
import { InstructorProfileNotices } from "./(components)/InstructorProfileNotices";
import { InstructorAccountForm } from "./(components)/InstructorAccountForm";
import { InstructorPublicSettingsForm } from "./(components)/InstructorPublicSettingsForm";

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
      setSuccessMsg(INSTRUCTOR_PROFILE_COPY.accountUpdatedMessage);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : INSTRUCTOR_PROFILE_EXTRA_COPY.updateFailedMessage,
      );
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
      setSuccessMsg(INSTRUCTOR_PROFILE_COPY.publicSettingsUpdatedMessage);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : INSTRUCTOR_PROFILE_EXTRA_COPY.publicUpdateFailedMessage,
      );
    }
  };

  const firstName = (name || tutorProfile?.name || "Tutor").split(" ")[0];

  return (
    <div className="space-y-6 pb-12 font-sans">
      <InstructorProfileHeader tutorId={tutorProfile?._id} />

      <InstructorProfileNotices successMsg={successMsg} errorMsg={errorMsg} />

      <InstructorAccountForm
        name={name}
        email={email}
        phone={phone}
        avatar={avatar}
        newPassword={newPassword}
        isSaving={updateProfile.isPending}
        onNameChange={setName}
        onEmailChange={setEmail}
        onPhoneChange={setPhone}
        onAvatarChange={setAvatar}
        onPasswordChange={setNewPassword}
        onSubmit={handleSubmit}
      />

      {tutorProfile && (
        <InstructorPublicSettingsForm
          bio={bio}
          availability={availability}
          isSaving={updateTutorProfile.isPending}
          onBioChange={setBio}
          onAvailabilityChange={setAvailability}
          onSubmit={handlePublicProfileSave}
        />
      )}
    </div>
  );
}
