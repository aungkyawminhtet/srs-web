"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getSession } from "next-auth/react";
import { getStoredAuth, setStoredAuth } from "@/lib/api/client";
import type { UserRole } from "@/lib/api/types";
import { isAdminWorkspaceRole } from "@/lib/permissions";

export const SYNC_CHANNEL_NAME = "srs_db_sync";

export function broadcastDbSync(resource?: string) {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.postMessage({ resource, timestamp: Date.now() });
    channel.close();
  } catch {
    // Ignore if BroadcastChannel is unavailable
  }
}

interface QueryProviderProps {
  children: React.ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 3, // 3 minutes fresh cache for instant page switches
            gcTime: 1000 * 60 * 15, // Keep inactive queries in memory for 15 minutes
            refetchOnWindowFocus: false,
            refetchOnMount: false, // Serve cached data instantly without re-fetching on navigation
            refetchOnReconnect: true,
            retry: 1,
          },
        },
      })
  );

  useEffect(() => {
    // Keep local auth store synchronized with NextAuth session whenever user or role changes
    getSession()
      .then((session) => {
        if (session?.user?.email && session.accessToken) {
          const stored = getStoredAuth();
          const role = (session.user.role || "student") as UserRole;
          if (
            !stored ||
            stored.email?.toLowerCase() !== session.user.email.toLowerCase() ||
            stored.role !== role ||
            !stored.token
          ) {
            setStoredAuth({
              _id: session.user.id || "",
              name: session.user.name || session.user.email.split("@")[0],
              email: session.user.email,
              avatar: session.user.image || "",
              role,
              token: session.accessToken,
              redirectUrl: isAdminWorkspaceRole(role)
                ? "/admin"
                : role === "instructor" || role === "tutor"
                ? "/instructor"
                : "/dashboard",
            });
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
      return;
    }
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.onmessage = (event) => {
      const resource = event.data?.resource;
      if (resource && typeof resource === "string") {
        queryClient.invalidateQueries({ queryKey: [resource] });
      } else {
        queryClient.invalidateQueries();
      }
    };
    return () => {
      channel.close();
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

export default QueryProvider;
