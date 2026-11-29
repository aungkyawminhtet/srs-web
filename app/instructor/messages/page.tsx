"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getStoredAuth } from "@/lib/api/client";
import { instructorStore, ChatThread } from "@/lib/instructorStore";
import { useRealtimeChat, ChatUser } from "@/hooks/useRealtimeChat";

export default function InstructorMessagesPage() {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>("th-1");
  const [inputText, setInputText] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const auth = getStoredAuth();
  const currentName = auth?.name || "Instructor";

  const currentUser: ChatUser = {
    name: currentName,
    role: "instructor",
    email: auth?.email || "instructor@funandlearn.edu",
  };

  useEffect(() => {
    setThreads(instructorStore.getThreads());
  }, []);

  const activeThread =
    threads.find((th) => th.id === activeThreadId) || threads[0];

  const {
    messages: realtimeMessages,
    sendMessage,
    sendTyping,
    isConnected,
    typingUser,
  } = useRealtimeChat({
    threadId: activeThread?.id || "th-1",
    currentUser,
    initialMessages: activeThread?.messages || [],
    onMessageReceived: (incomingMsg, thId) => {
      setThreads((prev) =>
        prev.map((th) =>
          th.id === thId
            ? {
                ...th,
                lastMessage: incomingMsg.text,
                lastMessageTime: incomingMsg.time,
                unreadCount: th.id === activeThreadId ? 0 : th.unreadCount + 1,
                messages: [...th.messages, incomingMsg],
              }
            : th
        )
      );
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [realtimeMessages, typingUser]);

  const handleSelectThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setThreads(instructorStore.markThreadRead(threadId));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    sendTyping(e.target.value.length > 0);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeThread) return;

    const trimmed = inputText.trim();
    sendMessage(trimmed);
    setInputText("");
    sendTyping(false);

    setThreads((prev) =>
      prev.map((th) =>
        th.id === activeThread.id
          ? { ...th, lastMessage: trimmed, lastMessageTime: "Just now" }
          : th
      )
    );
  };

  const filteredThreads = threads.filter((th) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      th.participantName.toLowerCase().includes(q) ||
      th.lastMessage.toLowerCase().includes(q) ||
      (th.courseTitle && th.courseTitle.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 pb-8 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Messages
        </h1>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
            isConnected
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-slate-100 text-slate-600 border-slate-200"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-emerald-500" : "bg-slate-400"
            }`}
          />
          {isConnected ? "Live" : "Offline"}
        </span>
      </div>

      {/* Clean 2-Column Chat Interface */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-190px)] min-h-[540px]">
        {/* Left: Conversations List */}
        <div className="md:col-span-4 border-r border-slate-200/80 flex flex-col h-full bg-slate-50/40">
          <div className="p-3 border-b border-slate-200/80 bg-white">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-8.5 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto sidebar-scroll divide-y divide-slate-100">
            {filteredThreads.map((th) => {
              const isSelected = th.id === activeThread?.id;
              const isAdmin = th.participantRole === "admin";

              return (
                <div
                  key={th.id}
                  onClick={() => handleSelectThread(th.id)}
                  className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-white border-l-3 border-l-[#0A5C4C]"
                      : "hover:bg-white/80"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                      isAdmin
                        ? "bg-[#0B1E2B] text-teal-300"
                        : "bg-[#0A5C4C] text-white"
                    }`}
                  >
                    {th.participantAvatar}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs text-[#0B1E2B] truncate">
                        {th.participantName}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {th.lastMessageTime}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {th.lastMessage}
                    </p>
                  </div>

                  {th.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#0A5C4C] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      {th.unreadCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Conversation */}
        {activeThread ? (
          <div className="md:col-span-8 flex flex-col h-full bg-white">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                    activeThread.participantRole === "admin"
                      ? "bg-[#0B1E2B] text-teal-300"
                      : "bg-[#0A5C4C] text-white"
                  }`}
                >
                  {activeThread.participantAvatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-sm text-[#0B1E2B]">
                      {activeThread.participantName}
                    </h2>
                    <Badge
                      variant="outline"
                      className="text-[10px] font-semibold capitalize"
                    >
                      {activeThread.participantRole}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {activeThread.courseTitle || activeThread.participantEmail}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto sidebar-scroll p-5 space-y-3 bg-slate-50/30">
              {realtimeMessages.map((msg) => {
                const isMe = msg.isMe;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-500">
                        {isMe ? "You" : msg.senderName}
                      </span>
                      <span>·</span>
                      <span>{msg.time}</span>
                    </div>

                    <div
                      className={`max-w-md rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-2xs ${
                        isMe
                          ? "bg-[#0A5C4C] text-white rounded-tr-xs"
                          : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {typingUser && (
                <div className="text-xs text-slate-500 italic px-3 py-1.5 bg-white rounded-full w-fit border border-slate-200/60">
                  {typingUser} is typing...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3.5 bg-white border-t border-slate-100 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={handleInputChange}
                placeholder={`Message ${activeThread.participantName}...`}
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="md:col-span-8 flex items-center justify-center text-sm text-slate-400">
            Select a conversation to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
