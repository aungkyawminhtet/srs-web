"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { setStoredAuth } from "@/lib/api/client";
import { login as loginApi } from "@/utils/api-requests/auth";
import { getStaffRoleMeta, isAdminWorkspaceRole } from "@/lib/permissions";
import type { UserRole } from "@/lib/api/types";
import { LOGIN_COPY, LOGIN_MESSAGES } from "@/constants/auth";
import { LoginHeader } from "./(components)/LoginHeader";
import { LoginFormCard } from "./(components)/LoginFormCard";

function getInitialError(err: string | null): string {
  if (!err) return "";
  if (err === "session_expired") return LOGIN_MESSAGES.sessionExpired;
  if (err === "admin_required") return LOGIN_MESSAGES.adminRequired;
  if (err === "instructor_required") return LOGIN_MESSAGES.instructorRequired;
  return LOGIN_MESSAGES.defaultAuthError;
}

function LoginContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "";
  const errorParam = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(getInitialError(errorParam));
  const [successMessage, setSuccessMessage] = useState("");

  // Handle Google OAuth Login
  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setErrorMessage("");

    try {
      await signIn("google", {
        callbackUrl: callbackUrl || "/dashboard",
      });
    } catch {
      setErrorMessage(LOGIN_MESSAGES.googleFailed);
      setGoogleLoading(false);
    }
  };

  // Handle Credentials Login (with NextAuth & Local Session Sync)
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage(LOGIN_MESSAGES.missingCredentials);
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const normalizedEmail = email.trim().toLowerCase();

      // 1. Authenticate with NextAuth (which validates against srs-server MongoDB)
      const result = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      // 2. Fetch full user session (including studentId, avatar, grade, phone) from backend API
      let fullUser: Awaited<ReturnType<typeof loginApi>> | null = null;
      try {
        fullUser = await loginApi({ email: normalizedEmail, password });
      } catch {
        // Offline demo fallback handled below via NextAuth session
      }

      const authSession = await getSession();
      const sessionToken = fullUser?.token || authSession?.accessToken;
      const sessionUserId = fullUser?._id || authSession?.user?.id;
      const sessionRole = (fullUser?.role ||
        authSession?.user?.role ||
        "student") as UserRole;
      const sessionName =
        fullUser?.name ||
        authSession?.user?.name ||
        normalizedEmail.split("@")[0];

      let destination = callbackUrl;

      if (isAdminWorkspaceRole(sessionRole)) {
        const roleMeta = getStaffRoleMeta(sessionRole);
        if (!fullUser) {
          setStoredAuth({
            _id: sessionUserId || "USR-ADMIN",
            name: sessionName,
            email: normalizedEmail,
            role: sessionRole,
            token: sessionToken || `mock-token-${sessionRole}`,
            redirectUrl: "/admin",
          });
        }
        destination = destination || "/admin";
        setSuccessMessage(LOGIN_MESSAGES.buildWorkspaceSuccess(roleMeta.label));
      } else if (sessionRole === "instructor" || sessionRole === "tutor") {
        if (!fullUser) {
          setStoredAuth({
            _id: sessionUserId || "INS-101",
            name: sessionName,
            email: normalizedEmail,
            role: "instructor",
            token: sessionToken || "mock-token-instructor",
            redirectUrl: "/instructor",
          });
        }
        destination = destination || "/instructor";
        setSuccessMessage(LOGIN_MESSAGES.instructorSuccess);
      } else {
        if (!fullUser) {
          setStoredAuth({
            _id: sessionUserId || "USR-STUDENT",
            name: sessionName,
            email: normalizedEmail,
            role: "student",
            token: sessionToken || "mock-token-student",
            redirectUrl: "/dashboard",
          });
        }
        destination = destination || "/dashboard";
        setSuccessMessage(LOGIN_MESSAGES.studentSuccess);
      }

      setTimeout(() => {
        window.location.href = destination;
      }, 400);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : LOGIN_MESSAGES.invalidCredentials,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
      <LoginHeader />
      <LoginFormCard
        email={email}
        password={password}
        showPassword={showPassword}
        loading={loading}
        googleLoading={googleLoading}
        errorMessage={errorMessage}
        successMessage={successMessage}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onToggleShowPassword={() => setShowPassword((prev) => !prev)}
        onGoogleLogin={handleGoogleLogin}
        onSubmit={handleCredentialsSubmit}
      />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-slate-400">
          {LOGIN_COPY.suspenseFallback}
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
