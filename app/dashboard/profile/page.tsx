"use client";

import React, { useEffect, useState } from "react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { useProfileQuery, useUpdateProfileMutation } from "@/hooks/api";
import {
  DEFAULT_STUDENT_GRADE,
  STUDENT_PROFILE_COPY,
} from "@/constants/dashboard/profile";
import { ProfileHeader } from "./(components)/ProfileHeader";
import { ProfileAlerts } from "./(components)/ProfileAlerts";
import { ProfileSkeleton } from "./(components)/ProfileSkeleton";
import { StudentIdentityCard } from "./(components)/StudentIdentityCard";
import { StudentPersonalInfoForm } from "./(components)/StudentPersonalInfoForm";

export default function StudentProfileDetailPage() {
  const [hasToken, setHasToken] = useState(false);
  const { data: profile, isLoading } = useProfileQuery(hasToken);
  const updateProfile = useUpdateProfileMutation();

  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState(DEFAULT_STUDENT_GRADE);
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
      setErrorMsg(STUDENT_PROFILE_COPY.errors.nameRequired);
      return;
    }

    if (!email.trim()) {
      setErrorMsg(STUDENT_PROFILE_COPY.errors.emailRequired);
      return;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        setErrorMsg(STUDENT_PROFILE_COPY.errors.passwordLength);
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg(STUDENT_PROFILE_COPY.errors.passwordMismatch);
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
      setSuccessMsg(STUDENT_PROFILE_COPY.successMessage);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : STUDENT_PROFILE_COPY.errors.updateFailed
      );
    }
  };

  if (isLoading && !name) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <ProfileHeader />
      <ProfileAlerts successMsg={successMsg} errorMsg={errorMsg} />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <StudentIdentityCard
          avatar={avatar}
          onAvatarChange={setAvatar}
          studentId={studentId}
          copiedId={copiedId}
          onCopyId={handleCopyId}
          grade={grade}
        />

        <StudentPersonalInfoForm
          studentId={studentId}
          name={name}
          onNameChange={setName}
          email={email}
          onEmailChange={setEmail}
          phone={phone}
          onPhoneChange={setPhone}
          grade={grade}
          onGradeChange={setGrade}
          newPassword={newPassword}
          onNewPasswordChange={setNewPassword}
          confirmPassword={confirmPassword}
          onConfirmPasswordChange={setConfirmPassword}
          isSaving={updateProfile.isPending}
        />
      </form>
    </div>
  );
}
