"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  MessageSquare,
  Paperclip,
} from "lucide-react";
import { apiRequest } from "@/utils/axios";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { connectSocket } from "@/lib/socket";
import { useProfileQuery } from "@/hooks/api";

interface ChatNotificationItem {
  _id: string;
  roomId: string;
  senderName: string;
  senderRole: "instructor" | "student" | "admin";
  senderEmail?: string;
  text: string;
  time?: string;
  attachmentName?: string;
  createdAt?: string;
}

interface MessageNotificationBellProps {
  portal: "student" | "instructor";
}

function formatRelativeTime(createdAt?: string, fallbackTime?: string): string {
  if (!createdAt) return fallbackTime || "Just now";
  const ts = new Date(createdAt).getTime();
  if (Number.isNaN(ts)) return fallbackTime || "Just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function MessageNotificationBell({
  portal,
}: MessageNotificationBellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [storedEmail, setStoredEmail] = useState("");
  const [items, setItems] = useState<ChatNotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = () => {
      const auth = getStoredAuth();
      setHasToken(Boolean(getAuthToken()));
      setStoredEmail(String(auth?.email || "").toLowerCase().trim());
    };
    sync();
    window.addEventListener("auth-session-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth-session-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const { data: profile } = useProfileQuery(hasToken);
  const userEmail = String(profile?.email || storedEmail || "")
    .toLowerCase()
    .trim();

  const fetchNotifications = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      setLoading((prev) => (items.length === 0 ? true : prev));
      const res = await apiRequest().get<{
        con: boolean;
        data: ChatNotificationItem[];
      }>("/chat/notifications");
      if (Array.isArray(res.data?.data)) {
        setItems(res.data.data);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, [items.length]);

  useEffect(() => {
    if (!hasToken) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [hasToken, fetchNotifications]);

  // Live Socket.IO listener for instant message notifications
  useEffect(() => {
    if (!hasToken || !userEmail) return;
    const socket = connectSocket();

    const handlePreview = (payload: {
      id?: string;
      threadId?: string;
      lastMessage?: string;
      lastMessageTime?: string;
      senderName?: string;
      senderEmail?: string;
      senderRole?: "instructor" | "student" | "admin";
      attachmentName?: string;
      createdAt?: string;
    }) => {
      if (!payload?.threadId || !payload?.lastMessage) return;
      const roomLower = payload.threadId.toLowerCase();
      const senderLower = String(payload.senderEmail || "")
        .toLowerCase()
        .trim();

      if (!roomLower.includes(userEmail)) return;
      if (senderLower && senderLower === userEmail) return;

      const msgId = payload.id || `live-${Date.now()}`;
      setItems((prev) => {
        if (prev.some((m) => m._id === msgId)) return prev;
        const incoming: ChatNotificationItem = {
          _id: msgId,
          roomId: payload.threadId!,
          senderName: payload.senderName || "New Message",
          senderRole:
            payload.senderRole ||
            (portal === "student" ? "instructor" : "student"),
          senderEmail: senderLower,
          text: payload.lastMessage!,
          time: payload.lastMessageTime,
          attachmentName: payload.attachmentName || "",
          createdAt: payload.createdAt || new Date().toISOString(),
        };
        return [incoming, ...prev].slice(0, 50);
      });
    };

    socket.on("thread_preview_update", handlePreview);
    return () => {
      socket.off("thread_preview_update", handlePreview);
    };
  }, [hasToken, userEmail, portal]);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const markComplete = async (id: string) => {
    setItems((prev) => prev.filter((item) => item._id !== id));
    if (id.startsWith("live-")) return;
    try {
      await apiRequest().patch(`/chat/notifications/${id}/read`);
    } catch {
      // already dismissed optimistically
    }
  };

  const handleCardClick = async (item: ChatNotificationItem) => {
    await markComplete(item._id);
    setOpen(false);
    if (portal === "student") {
      router.push(
        `/dashboard/messages?advisor=${encodeURIComponent(item.senderName)}`
      );
    } else {
      router.push("/instructor/messages");
    }
  };

  const handleMarkAllComplete = async () => {
    if (items.length === 0) return;
    setItems([]);
    try {
      await apiRequest().patch("/chat/notifications/read-all");
    } catch {
      // ignore
    }
  };

  const unreadCount = items.length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        aria-label="Message notifications"
        title="Message notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-sky-600" />
              <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Messages
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-[10px] font-bold">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllComplete}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Complete all</span>
              </button>
            )}
          </div>

          {/* Notification Cards */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {loading && items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Loading messages...
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Bell className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-700">
                  All caught up!
                </p>
                <p className="text-[11px] text-slate-400">
                  No unread messages right now.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item._id}
                  onClick={() => handleCardClick(item)}
                  className="p-3.5 hover:bg-sky-50/50 transition-colors cursor-pointer flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {item.senderName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {item.senderName}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {formatRelativeTime(item.createdAt, item.time)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-0.5 leading-snug">
                        {item.text}
                      </p>
                      {item.attachmentName && (
                        <div className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                          <Paperclip className="w-3 h-3" />
                          <span className="truncate max-w-[160px]">
                            {item.attachmentName}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Complete / Dismiss button on card */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      markComplete(item._id);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-500 hover:text-emerald-700 transition-colors shrink-0 cursor-pointer"
                    title="Mark complete"
                    aria-label="Mark message complete"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer link */}
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/50 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(
                  portal === "student"
                    ? "/dashboard/messages"
                    : "/instructor/messages"
                );
              }}
              className="text-xs font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              Open Messages Inbox →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
