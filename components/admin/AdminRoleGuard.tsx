"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { useProfileQuery } from "@/hooks/api";
import {
  canAccessAdminPath,
  getStaffRoleMeta,
  isAdminWorkspaceRole,
} from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";

export function AdminRoleGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: nextAuthSession } = useSession();
  const [storedRole, setStoredRole] = useState<string | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const sync = () => {
      const auth = getStoredAuth();
      setStoredRole(auth?.role || null);
      setHasToken(Boolean(getAuthToken()));
      setMounted(true);
    };
    sync();
    window.addEventListener("auth-session-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth-session-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const { data: liveProfile } = useProfileQuery(hasToken);
  const candidateRoles = [
    liveProfile?.role,
    storedRole,
    nextAuthSession?.user?.role,
  ];
  const effectiveRole =
    candidateRoles.find((r) => isAdminWorkspaceRole(r)) || "admin";

  if (!mounted) {
    return <>{children}</>;
  }

  if (isAdminWorkspaceRole(effectiveRole) && !canAccessAdminPath(effectiveRole, pathname)) {
    const meta = getStaffRoleMeta(effectiveRole);
    return (
      <div className="py-12 flex items-center justify-center">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm max-w-lg w-full p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/70 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <Badge
              variant="outline"
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${meta.badgeClass}`}
            >
              {meta.label}
            </Badge>
            <h2 className="text-xl font-black text-[#0B1E2B] font-display">
              Access Restricted for Your Role
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your account is assigned the <strong className="text-slate-700">{meta.label}</strong>{" "}
              role ({meta.scopeSummary}). Contact an Administrator if you need permission to
              manage this section.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Overview</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
