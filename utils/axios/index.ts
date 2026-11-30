import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from "axios";
import {
  clearAuthSession,
  getAuthToken,
  getStoredAuth,
  setStoredAuth,
} from "@/lib/api/client";

/**
 * Normalizes configured base API URL
 */
const getProxyBasePath = (): string => {
  const configuredBaseApi =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_BASE_API ||
    "http://localhost:4000/api/v1";

  try {
    const parsedUrl = new URL(configuredBaseApi);
    return parsedUrl.toString().replace(/\/$/, "");
  } catch {
    return configuredBaseApi.startsWith("/")
      ? configuredBaseApi.replace(/\/$/, "")
      : "http://localhost:4000/api/v1";
  }
};

let isUnauthorizedRedirecting = false;
let activeRefreshPromise: Promise<string | null> | null = null;

/**
 * Handles unrecoverable 401 Unauthorized responses globally
 */
const handleUnauthorized = () => {
  if (typeof window === "undefined" || isUnauthorizedRedirecting) {
    return;
  }

  clearAuthSession();

  const pathname = window.location.pathname;
  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password"
  ) {
    return;
  }

  isUnauthorizedRedirecting = true;
  window.location.href = `/login?error=session_expired&callbackUrl=${encodeURIComponent(
    pathname
  )}`;
};

/**
 * Single-flight silent access token refresh using httpOnly refreshToken cookie
 */
const refreshAccessToken = async (baseURL: string): Promise<string | null> => {
  if (typeof window === "undefined") return null;

  if (!activeRefreshPromise) {
    activeRefreshPromise = axios
      .post(
        `${baseURL}/auth/refresh-token`,
        {},
        {
          withCredentials: true,
          timeout: 10000,
          headers: { Accept: "application/json" },
        }
      )
      .then((res) => {
        const payload = res.data?.data ?? res.data?.result ?? res.data;
        const newToken: string | undefined = payload?.token;
        if (!newToken) return null;

        const current = getStoredAuth();
        const refreshedUser = payload?.user;
        if (current || refreshedUser) {
          setStoredAuth({
            ...(current || {}),
            ...(refreshedUser || {}),
            _id: refreshedUser?._id || current?._id || "",
            name: refreshedUser?.name || current?.name || "",
            email: refreshedUser?.email || current?.email || "",
            role: refreshedUser?.role || current?.role || "student",
            token: newToken,
          });
        }
        return newToken;
      })
      .catch(() => null)
      .finally(() => {
        activeRefreshPromise = null;
      });
  }

  return activeRefreshPromise;
};

/**
 * Creates and returns a configured Axios instance with silent 401 refresh
 */
export const apiRequest = (
  token?: string | null | undefined,
  config?: AxiosRequestConfig
): AxiosInstance => {
  const effectiveToken = token || getAuthToken();

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(config?.headers as Record<string, string>),
  };

  if (effectiveToken) {
    headers.Authorization = `Bearer ${effectiveToken}`;
  }

  const baseURL = getProxyBasePath();

  const instance = axios.create({
    baseURL,
    timeout: 30000,
    withCredentials: true,
    headers,
    ...config,
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<any>) => {
      const originalRequest = error.config as
        | (AxiosRequestConfig & { _retry?: boolean })
        | undefined;
      const reqUrl = String(originalRequest?.url || "");
      const isAuthEndpoint =
        reqUrl.includes("/auth/login") ||
        reqUrl.includes("/auth/register") ||
        reqUrl.includes("/auth/refresh");

      if (
        error.response?.status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !isAuthEndpoint
      ) {
        originalRequest._retry = true;
        const freshToken = await refreshAccessToken(baseURL);
        if (freshToken) {
          originalRequest.headers = {
            ...(originalRequest.headers as Record<string, string>),
            Authorization: `Bearer ${freshToken}`,
          };
          return instance.request(originalRequest);
        }
        handleUnauthorized();
      } else if (error.response?.status === 401 && !isAuthEndpoint) {
        handleUnauthorized();
      }

      const serverMsg =
        error.response?.data?.msg ||
        error.response?.data?.message ||
        error.message ||
        "An unexpected API error occurred";

      const enhancedError = new Error(serverMsg) as Error & {
        status?: number;
        data?: any;
        response?: any;
      };
      enhancedError.status = error.response?.status || 500;
      enhancedError.data = error.response?.data;
      enhancedError.response = error.response;

      return Promise.reject(enhancedError);
    }
  );

  return instance;
};

export default apiRequest;
