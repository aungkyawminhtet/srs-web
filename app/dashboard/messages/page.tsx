"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Send } from "lucide-react";
import { useRealtimeChat, ChatUser } from "@/hooks/useRealtimeChat";
import { getStoredAuth } from "@/lib/api/client";
import { useTutorsQuery } from "@/hooks/api";

function MessagesContent() {
  const searchParams = useSearchParams();
  const advisorParam = searchParams ? searchParams.get("advisor") : null;

  const { data: tutors } = useTutorsQuery();
  const [studentName, setStudentName] = useState("Student");
  const [studentEmail, setStudentEmail] = useState("student@funandlearn.edu");
  const [activeThread, setActiveThread] = useState("support");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const auth = getStoredAuth();
    if (auth?.name) setStudentName(auth.name);
    if (auth?.email) setStudentEmail(auth.email);
  }, []);

  const advisors = [
    ...(tutors ?? []).map((t) => ({
      id: t._id,
      name: t.name,
      role: t.title || t.role || "Academic Advisor",
      sub: t.subject || (t.specialization || []).join(", ") || "Course Mentor",
      avatar: t.avatar || "",
    })),
    {
      id: "support",
      name: "Academic Support",
      role: "Student Operations",
      sub: "Scheduling & Account Support",
      avatar: "",
    },
  ];

  useEffect(() => {
    if (advisorParam && advisors.length > 0) {
      const match = advisors.find((a) =>
        a.name.toLowerCase().includes(advisorParam.toLowerCase())
      );
      if (match) {
        setActiveThread(match.id);
        return;
      }
    }
    if (advisors.length > 0 && !advisors.some((a) => a.id === activeThread)) {
      setActiveThread(advisors[0].id);
    }
  }, [advisorParam, tutors]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentUser: ChatUser = {
    name: studentName,
    role: "student",
    email: studentEmail,
  };

  const currentAdvisor = advisors.find((a) => a.id === activeThread) || advisors[0];

  const {
    messages,
    sendMessage,
    sendTyping,
    isConnected,
    typingUser,
  } = useRealtimeChat({
    threadId: activeThread,
    currentUser,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText.trim());
    setInputText("");
    sendTyping(false);
  };

  const filteredAdvisors = advisors.filter((adv) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      adv.name.toLowerCase().includes(q) ||
      adv.sub.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 pb-8 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Messages
        </h1>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
            isConnected
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-slate-100 text-slate-600 border-slate-200"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
            }`}
          />
          {isConnected ? "Live" : "Offline"}
        </span>
      </div>

      {/* Clean 2-Column Chat Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-210px)] min-h-[520px]">
        {/* Left Thread List */}
        <div className="lg:col-span-4 border-r border-slate-200/80 flex flex-col bg-slate-50/40">
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search advisors..."
                className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-1.5">
            {filteredAdvisors.map((adv) => {
              const isSelected = activeThread === adv.id;
              return (
                <button
                  key={adv.id}
                  type="button"
                  onClick={() => setActiveThread(adv.id)}
                  className={`w-full text-left p-3 rounded-2xl transition-all flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? "bg-[#EAF5F2] border border-[#0A5C4C]/20"
                      : "hover:bg-white border border-transparent"
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[#0A5C4C] text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                    {adv.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={adv.avatar} alt={adv.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{adv.name.slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{adv.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{adv.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Active Thread */}
        <div className="lg:col-span-8 flex flex-col h-full bg-white">
          <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#0A5C4C] text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
              {currentAdvisor.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentAdvisor.avatar}
                  alt={currentAdvisor.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{currentAdvisor.name.slice(0, 2).toUpperCase()}</span>
              )}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">{currentAdvisor.name}</div>
              <div className="text-[11px] text-slate-500">{currentAdvisor.sub}</div>
            </div>
          </div>

          <div className="flex-1 p-5 overflow-y-auto sidebar-scroll space-y-3.5 bg-slate-50/20">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Start a conversation with {currentAdvisor.name}.
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isMe ? "items-end" : "items-start"}`}
                >
                  <div className="text-[10px] text-slate-400 mb-1 px-1">
                    {msg.isMe ? "You" : msg.senderName} · {msg.time}
                  </div>
                  <div
                    className={`px-4 py-2.5 rounded-2xl max-w-md text-xs sm:text-sm leading-relaxed ${
                      msg.isMe
                        ? "bg-[#0A5C4C] text-white rounded-br-xs"
                        : "bg-white border border-slate-200 text-slate-800 rounded-bl-xs"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {typingUser && (
              <div className="text-xs text-slate-400 italic">{typingUser} is typing...</div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-3.5 border-t border-slate-200/80 bg-white flex items-center gap-2.5"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                sendTyping(e.target.value.length > 0);
              }}
              placeholder={`Message ${currentAdvisor.name}...`}
              className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-xs sm:text-sm focus:outline-none focus:border-[#0A5C4C]"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="w-10 h-10 rounded-full bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-40 text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading messages...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
