"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { getSocket, connectSocket } from "@/lib/socket";
import { ChatMessage, instructorStore } from "@/lib/instructorStore";

export interface ChatUser {
  name: string;
  role: "instructor" | "student" | "admin";
  email?: string;
}

export function resolveCanonicalRoomId(threadId: string): string {
  if (!threadId || threadId === "empty") return "";
  if (threadId === "th-1" || threadId === "lin") return "room-lin-emma";
  if (threadId === "th-admin" || threadId === "support")
    return "room-academic-support";
  if (threadId === "th-maya" || threadId === "maya") return "room-maya-emma";
  return `room-${threadId}`;
}

const EMPTY_MESSAGES: ChatMessage[] = [];

export function useRealtimeChat({
  threadId,
  currentUser,
  initialMessages = EMPTY_MESSAGES,
  onMessageReceived,
}: {
  threadId: string;
  currentUser: ChatUser;
  initialMessages?: ChatMessage[];
  onMessageReceived?: (message: ChatMessage, threadId: string) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeRoomRef = useRef<string>("");
  const prevThreadIdRef = useRef<string>(threadId);
  const onMessageReceivedRef = useRef(onMessageReceived);
  onMessageReceivedRef.current = onMessageReceived;

  const isOwnMessage = useCallback(
    (rawMsg: { senderName?: string; senderRole?: string; senderEmail?: string }) => {
      const myEmail = (currentUser.email || "").toLowerCase().trim();
      const msgEmail = (rawMsg.senderEmail || "").toLowerCase().trim();
      if (myEmail && msgEmail) {
        return myEmail === msgEmail;
      }
      return (
        rawMsg.senderRole === currentUser.role &&
        rawMsg.senderName === currentUser.name
      );
    },
    [currentUser.email, currentUser.name, currentUser.role]
  );

  // Reset messages when switching threads
  useEffect(() => {
    if (prevThreadIdRef.current !== threadId) {
      prevThreadIdRef.current = threadId;
      setMessages(initialMessages);
      return;
    }
    if (initialMessages.length > 0) {
      setMessages((prev) => (prev.length === 0 ? initialMessages : prev));
    }
  }, [threadId, initialMessages]);

  // Connect socket and handle room joining + history sync
  useEffect(() => {
    const canonicalRoom = resolveCanonicalRoomId(threadId);
    activeRoomRef.current = canonicalRoom;

    const socket = connectSocket();
    setIsConnected(socket.connected);

    const joinRoom = () => {
      if (!canonicalRoom) return;
      socket.emit("join_thread", {
        threadId: canonicalRoom,
        user: { name: currentUser.name, role: currentUser.role },
      });
    };

    const onConnect = () => {
      setIsConnected(true);
      joinRoom();
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    if (socket.connected) {
      joinRoom();
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    // Load persisted room history on join
    const handleThreadHistory = (payload: {
      threadId: string;
      messages: any[];
    }) => {
      if (!canonicalRoom || payload?.threadId !== canonicalRoom) return;
      const historyList: ChatMessage[] = (payload.messages || []).map(
        (rawMsg) => ({
          id: rawMsg.id || `msg-${Date.now()}`,
          senderName: rawMsg.senderName,
          senderRole: rawMsg.senderRole,
          text: rawMsg.text,
          time: rawMsg.time || "Just now",
          isMe: isOwnMessage(rawMsg),
        })
      );
      setMessages(historyList);
    };

    // Listen for incoming realtime messages
    const handleNewMessage = (rawMsg: any) => {
      if (!canonicalRoom || rawMsg.threadId !== canonicalRoom) return;

      const incomingMsg: ChatMessage = {
        id: rawMsg.id || `msg-${Date.now()}`,
        senderName: rawMsg.senderName,
        senderRole: rawMsg.senderRole,
        text: rawMsg.text,
        time: rawMsg.time || "Just now",
        isMe: isOwnMessage(rawMsg),
      };

      setMessages((prev) => {
        if (
          prev.some(
            (m) =>
              m.id === incomingMsg.id ||
              (m.text === incomingMsg.text &&
                m.time === incomingMsg.time &&
                m.senderName === incomingMsg.senderName)
          )
        ) {
          return prev;
        }
        return [...prev, incomingMsg];
      });

      setTypingUser(null);

      if (onMessageReceivedRef.current) {
        onMessageReceivedRef.current(incomingMsg, threadId);
      }
    };

    const handleUserTyping = (data: {
      threadId: string;
      userName: string;
      isTyping: boolean;
    }) => {
      if (!canonicalRoom || data.threadId !== canonicalRoom) return;
      if (data.userName === currentUser.name) return;

      if (data.isTyping) {
        setTypingUser(data.userName);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
          setTypingUser(null);
        }, 3000);
      } else {
        setTypingUser(null);
      }
    };

    socket.on("thread_history", handleThreadHistory);
    socket.on("new_message", handleNewMessage);
    socket.on("user_typing", handleUserTyping);

    return () => {
      if (canonicalRoom) {
        socket.emit("leave_thread", { threadId: canonicalRoom });
      }
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("thread_history", handleThreadHistory);
      socket.off("new_message", handleNewMessage);
      socket.off("user_typing", handleUserTyping);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [threadId, currentUser.name, currentUser.role, currentUser.email, isOwnMessage]);

  const sendMessage = useCallback(
    (text: string, attachmentName?: string) => {
      const trimmed = text.trim();
      const canonicalRoom = resolveCanonicalRoomId(threadId);
      if (!trimmed || !canonicalRoom) return;

      const socket = connectSocket();
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });

      const newChatMessage: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        text: trimmed,
        time: timeStr,
        isMe: true,
      };

      if (socket && socket.connected) {
        socket.emit("send_message", {
          threadId: canonicalRoom,
          senderName: currentUser.name,
          senderRole: currentUser.role,
          senderEmail: currentUser.email,
          text: trimmed,
          time: timeStr,
          attachmentName,
        });
        socket.emit("typing", {
          threadId: canonicalRoom,
          userName: currentUser.name,
          userRole: currentUser.role,
          isTyping: false,
        });
      } else {
        setMessages((prev) => [...prev, newChatMessage]);
      }

      try {
        if (
          threadId.startsWith("th-") ||
          threadId === "th-1" ||
          threadId === "th-admin"
        ) {
          instructorStore.sendChatMessage(threadId, trimmed, currentUser.name);
        }
      } catch (err) {
        console.warn("Could not save to instructorStore:", err);
      }

      return newChatMessage;
    },
    [threadId, currentUser]
  );

  const sendTyping = useCallback(
    (isTyping: boolean) => {
      const canonicalRoom = resolveCanonicalRoomId(threadId);
      if (!canonicalRoom) return;
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit("typing", {
          threadId: canonicalRoom,
          userName: currentUser.name,
          userRole: currentUser.role,
          isTyping,
        });
      }
    },
    [threadId, currentUser]
  );

  return {
    messages,
    setMessages,
    sendMessage,
    sendTyping,
    isConnected,
    typingUser,
  };
}
