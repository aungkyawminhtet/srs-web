"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useRegisterMutation } from "@/hooks/api";
import {
  DEFAULT_REGISTER_GRADE,
  REGISTER_COPY,
  REGISTER_MESSAGES,
} from "@/constants/auth";
import { RegisterHeader } from "./(components)/RegisterHeader";
import { RegisterFormCard } from "./(components)/RegisterFormCard";

function RegisterContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "";
  const errorParam = searchParams.get("error");

  const registerMutation = useRegisterMutation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState(DEFAULT_REGISTER_GRADE);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    errorParam ? REGISTER_MESSAGES.errorParamDefault : "",
  );
  const [successMessage, setSuccessMessage] = useState("");

  // Handle Google OAuth Direct Registration
  const handleGoogleRegister = async () => {
    setGoogleLoading(true);
    setErrorMessage("");

    try {
      await signIn("google", {
        callbackUrl: callbackUrl || "/dashboard",
      });
    } catch {
      setErrorMessage(REGISTER_MESSAGES.googleFailed);
      setGoogleLoading(false);
    }
  };

  // Handle Credentials Registration
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!name.trim()) {
      setErrorMessage(REGISTER_MESSAGES.missingName);
      return;
    }

    if (!email.trim()) {
      setErrorMessage(REGISTER_MESSAGES.missingEmail);
      return;
    }

    if (!phone.trim()) {
      setErrorMessage(REGISTER_MESSAGES.missingPhone);
      return;
    }

    if (password.length < 6) {
      setErrorMessage(REGISTER_MESSAGES.shortPassword);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(REGISTER_MESSAGES.passwordMismatch);
      return;
    }

    if (!agreeTerms) {
      setErrorMessage(REGISTER_MESSAGES.mustAcceptTerms);
      return;
    }

    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      // 1. Persist new user directly in MongoDB via srs-server
      const createdUser = await registerMutation.mutateAsync({
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        grade,
        password,
        role: "student",
      });

      // 2. Sync NextAuth JWT session alongside stored backend session
      await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });

      setSuccessMessage(REGISTER_MESSAGES.registerSuccess);

      // 3. Redirect to target portal
      const targetUrl = callbackUrl || createdUser.redirectUrl || "/dashboard";
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 400);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : REGISTER_MESSAGES.registerFailed,
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
      <RegisterHeader />
      <RegisterFormCard
        name={name}
        email={email}
        phone={phone}
        grade={grade}
        password={password}
        confirmPassword={confirmPassword}
        showPassword={showPassword}
        showConfirmPassword={showConfirmPassword}
        agreeTerms={agreeTerms}
        loading={loading}
        googleLoading={googleLoading}
        errorMessage={errorMessage}
        successMessage={successMessage}
        onNameChange={setName}
        onEmailChange={setEmail}
        onPhoneChange={setPhone}
        onGradeChange={setGrade}
        onPasswordChange={setPassword}
        onConfirmPasswordChange={setConfirmPassword}
        onToggleShowPassword={() => setShowPassword((prev) => !prev)}
        onToggleShowConfirmPassword={() =>
          setShowConfirmPassword((prev) => !prev)
        }
        onAgreeTermsChange={setAgreeTerms}
        onGoogleRegister={handleGoogleRegister}
        onSubmit={handleRegisterSubmit}
      />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-slate-400">
          {REGISTER_COPY.suspenseFallback}
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
