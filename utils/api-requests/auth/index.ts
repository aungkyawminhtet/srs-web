import { apiRequest } from "@/utils/axios";
import { getStoredAuth, setStoredAuth } from "@/lib/api/client";
import type { UserSession } from "@/lib/api/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: "student" | "admin";
  grade?: string;
  phone?: string;
  avatar?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
  grade?: string;
  avatar?: string;
  password?: string;
}

export interface AuthApiResponse {
  con: boolean;
  msg: string;
  data: UserSession;
}

/**
 * Log in with email and password
 */
export async function login(data: LoginPayload): Promise<UserSession> {
  const response = await apiRequest().post<AuthApiResponse>("/auth/login", data);
  const session = response.data.data;
  setStoredAuth(session);
  return session;
}

/**
 * Register a new user
 */
export async function register(data: RegisterPayload): Promise<UserSession> {
  const response = await apiRequest().post<AuthApiResponse>("/auth/register", data);
  const session = response.data.data;
  setStoredAuth(session);
  return session;
}

/**
 * Get current authenticated user profile and sync stored session fields
 */
export async function getCurrentUser(token?: string): Promise<UserSession> {
  const response = await apiRequest(token).get<AuthApiResponse>("/auth/profile");
  const profile = response.data.data;
  const current = getStoredAuth();
  if (profile && current) {
    const needsSync =
      current.studentId !== profile.studentId ||
      current.name !== profile.name ||
      current.avatar !== profile.avatar ||
      current.phone !== profile.phone ||
      current.grade !== profile.grade;
    if (needsSync) {
      setStoredAuth({
        ...current,
        ...profile,
        token: current.token,
      });
    }
  }
  return profile;
}

/**
 * Update current authenticated user profile
 */
export async function updateCurrentUser(
  data: UpdateProfilePayload,
  token?: string
): Promise<UserSession> {
  const response = await apiRequest(token).put<AuthApiResponse>("/auth/profile", data);
  const updated = response.data.data;
  const current = getStoredAuth();
  setStoredAuth({
    ...(current || {}),
    ...updated,
    token: current?.token || updated.token,
  });
  return updated;
}

/**
 * Log out and clear session
 */
export async function logout(token?: string): Promise<void> {
  try {
    await apiRequest(token).post("/auth/logout");
  } catch {
    // Ignore network error on logout
  } finally {
    setStoredAuth(null);
  }
}

/**
 * Refresh authentication token
 */
export async function refreshToken(token?: string): Promise<UserSession> {
  const response = await apiRequest(token).post<AuthApiResponse>("/auth/refresh");
  const session = response.data.data;
  setStoredAuth(session);
  return session;
}
