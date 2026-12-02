"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Bell, Calendar, CheckCheck, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { canAccessAdminPath, isAdminWorkspaceRole } from "@/lib/permissions";
import {
  useAllEnrollmentsQuery,
  useConsultationsQuery,
  useMarkAllConsultationsReadMutation,
  useProfileQuery,
  useUpdateConsultationMutation,
} from "@/hooks/api";
import type { ConsultationItem, EnrollmentItem } from "@/lib/api/types";

const READ_PAYMENTS_KEY = "admin_read_payment_notifications";

interface UnifiedNotification {
  id: string;
  rawId: string;
  type: "consultation" | "payment";
  title: string;
  message: string;
  status: string;
  isPending: boolean;
  isUnread: boolean;
  timestamp: number;
}

function getPaymentAmount(item: EnrollmentItem): number {
  return Number(
    (item as unknown as { amount?: number }).amount ?? item.amountPaid ?? 0,
  );
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "complete":
    case "approved":
    case "completed":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "rejected":
      return "bg-rose-100 text-rose-800 border-rose-200";
    default:
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}

export function AdminNotificationBell() {
  const router = useRouter();
  const { data: nextAuthSession } = useSession();
  const [open, setOpen] = useState(false);
  const [storedRole, setStoredRole] = useState<string | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [readPaymentIds, setReadPaymentIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = () => {
      const auth = getStoredAuth();
      setStoredRole(auth?.role || null);
      setHasToken(Boolean(getAuthToken()));
    };
    sync();
    try {
      const raw = localStorage.getItem(READ_PAYMENTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setReadPaymentIds(parsed);
      }
    } catch {
      // ignore storage errors
    }
    window.addEventListener("auth-session-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth-session-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const persistReadPaymentIds = (ids: string[]) => {
    setReadPaymentIds(ids);
    try {
      localStorage.setItem(READ_PAYMENTS_KEY, JSON.stringify(ids));
    } catch {
      // ignore storage errors
    }
  };

  const { data: liveProfile } = useProfileQuery(hasToken);
  const activeRole =
    [liveProfile?.role, storedRole, nextAuthSession?.user?.role].find((r) =>
      isAdminWorkspaceRole(r),
    ) || "admin";

  const canViewConsultations = canAccessAdminPath(
    activeRole,
    "/admin/consultations",
  );
  const canViewPayments = canAccessAdminPath(activeRole, "/admin/payments");

  const { data: consultations } = useConsultationsQuery(
    undefined,
    hasToken && canViewConsultations,
  );
  const { data: enrollments } = useAllEnrollmentsQuery(
    { summary: "true" },
    hasToken && canViewPayments,
  );

  const updateConsultationMutation = useUpdateConsultationMutation();
  const markAllConsultationsReadMutation =
    useMarkAllConsultationsReadMutation();

  const readPaymentSet = useMemo(
    () => new Set(readPaymentIds),
    [readPaymentIds],
  );

  const notifications = useMemo<UnifiedNotification[]>(() => {
    const list: UnifiedNotification[] = [];

    if (canViewConsultations) {
      (consultations ?? [])
        .filter((item: ConsultationItem) => item.status !== "complete")
        .forEach((item: ConsultationItem) => {
          list.push({
            id: `consultation:${item._id}`,
            rawId: item._id,
            type: "consultation",
            title: item.fullName,
            message: `Consultation request · ${item.programTitle}`,
            status: item.status,
            isPending: item.status === "pending",
            isUnread: !item.isRead,
            timestamp: new Date(item.createdAt).getTime() || 0,
          });
        });
    }

    if (canViewPayments) {
      (enrollments ?? [])
        .filter(
          (item: EnrollmentItem) =>
            item.status !== "approved" && item.status !== "completed",
        )
        .forEach((item: EnrollmentItem) => {
          const amount = getPaymentAmount(item);
          const studentLabel =
            item.studentName || item.studentEmail || "Student payment";
          const programLabel = item.programTitle || "Program";
          const amountText =
            amount > 0 ? `$${amount.toLocaleString()}` : "Receipt";
          list.push({
            id: `payment:${item._id}`,
            rawId: item._id,
            type: "payment",
            title: studentLabel,
            message: `Payment ${amountText} · ${programLabel}`,
            status: item.status,
            isPending: item.status === "pending",
            isUnread:
              item.status === "pending" && !readPaymentSet.has(item._id),
            timestamp:
              new Date(item.createdAt || item.paymentDate || 0).getTime() || 0,
          });
        });
    }

    return list.sort((a, b) => b.timestamp - a.timestamp);
  }, [
    canViewConsultations,
    canViewPayments,
    consultations,
    enrollments,
    readPaymentSet,
  ]);

  const unreadCount = notifications.filter((n) => n.isUnread).length;
  const pendingCount = notifications.filter((n) => n.isPending).length;
  const badgeCount = unreadCount > 0 ? unreadCount : pendingCount;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (!canViewConsultations && !canViewPayments) {
    return null;
  }

  const handleMarkAllRead = () => {
    if (
      canViewConsultations &&
      notifications.some((n) => n.type === "consultation" && n.isUnread)
    ) {
      markAllConsultationsReadMutation.mutate();
    }
    if (canViewPayments) {
      const paymentIds = notifications
        .filter((n) => n.type === "payment")
        .map((n) => n.rawId);
      const merged = Array.from(new Set([...readPaymentIds, ...paymentIds]));
      persistReadPaymentIds(merged);
    }
  };

  const handleOpenItem = (item: UnifiedNotification) => {
    if (item.type === "consultation") {
      if (item.isUnread) {
        updateConsultationMutation.mutate({
          id: item.rawId,
          payload: { isRead: true },
        });
      }
      setOpen(false);
      router.push(`/admin/consultations?view=${item.rawId}`);
    } else {
      if (!readPaymentSet.has(item.rawId)) {
        persistReadPaymentIds([...readPaymentIds, item.rawId]);
      }
      setOpen(false);
      router.push("/admin/payments");
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-full text-slate-500 hover:text-[#0A5C4C] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-emerald-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell className="w-4 h-4" />
        {badgeCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
            {badgeCount > 99 ? "99+" : badgeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#111f2c] border border-slate-200/90 dark:border-slate-700/70 shadow-xl shadow-slate-900/12 z-50 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-100">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Notifications
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {pendingCount} pending · {notifications.length} total
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0A5C4C] dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark read</span>
              </button>
            )}
          </div>

          {/* Short Notification List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-slate-400">
                No notifications yet.
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenItem(item)}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-start gap-2.5 ${
                    item.isUnread
                      ? "bg-[#EAF5F2]/50 dark:bg-emerald-950/20"
                      : ""
                  }`}
                >
                  <div
                    className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      item.type === "payment"
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                        : "bg-emerald-50 text-[#0A5C4C] dark:bg-emerald-950/50 dark:text-emerald-400"
                    }`}
                  >
                    {item.type === "payment" ? (
                      <CreditCard className="w-3.5 h-3.5" />
                    ) : (
                      <Calendar className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {item.isUnread && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0A5C4C] dark:bg-emerald-400 shrink-0" />
                        )}
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </span>
                      </div>
                      <Badge
                        variant="outline"
                        className={`shrink-0 px-2 py-0 rounded-full text-[10px] font-bold capitalize ${getStatusBadgeClass(
                          item.status,
                        )}`}
                      >
                        {item.status}
                      </Badge>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.message}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
