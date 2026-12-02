"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, Send, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { useRealtimeChat, ChatUser } from "@/hooks/useRealtimeChat";
import {
  useAllEnrollmentsQuery,
  useProfileQuery,
  useProgramsQuery,
  useTutorsQuery,
} from "@/hooks/api";

const extractId = (val: any): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

function InstructorMessagesContent() {
  const searchParams = useSearchParams();
  const studentParam = searchParams ? searchParams.get("student") : null;
  const { data: session } = useSession();

  const { data: enrollments, isLoading: enrollmentsLoading } =
    useAllEnrollmentsQuery({ summary: "true" });
  const { data: programs } = useProgramsQuery({ all: "true" });
  const { data: tutors } = useTutorsQuery({ all: "true" });

  const [hasToken, setHasToken] = useState(false);
  const [storedName, setStoredName] = useState("");
  const [storedEmail, setStoredEmail] = useState("");
  const [activeRoomId, setActiveRoomId] = useState("");
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const auth = getStoredAuth();
      setStoredName(auth?.name || "");
      setStoredEmail((auth?.email || "").toLowerCase().trim());
      setHasToken(Boolean(getAuthToken()));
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

  const authName =
    liveProfile?.name ||
    session?.user?.name ||
    storedName ||
    "Instructor";
  const authEmail = (
    liveProfile?.email ||
    session?.user?.email ||
    storedEmail ||
    ""
  )
    .toLowerCase()
    .trim();

  // Resolve students enrolled in this instructor's connected program(s)
  const studentThreads = useMemo(() => {
    const myTutorProfile = (tutors ?? []).find(
      (t) =>
        (authEmail && t.email?.toLowerCase() === authEmail) ||
        t.name.toLowerCase() === authName.toLowerCase(),
    );

    const myProgramIds = new Set<string>(
      (myTutorProfile?.programIds || []).map(extractId).filter(Boolean),
    );
    const myProgramTitles = new Set<string>();

    (programs ?? []).forEach((p) => {
      const linkedToMe =
        (myTutorProfile &&
          (extractId(p.tutorId) === myTutorProfile._id ||
            (p.instructorIds || []).some(
              (iid) => extractId(iid) === myTutorProfile._id,
            ))) ||
        (p.tutorName && p.tutorName.toLowerCase() === authName.toLowerCase());
      if (linkedToMe) {
        myProgramIds.add(p._id);
        myProgramTitles.add(p.title.toLowerCase());
      }
    });

    const instructorKey = (
      myTutorProfile?.email ||
      authEmail ||
      myTutorProfile?._id ||
      "instructor"
    )
      .toLowerCase()
      .trim();

    const map = new Map<
      string,
      {
        roomId: string;
        studentName: string;
        studentEmail: string;
        courses: string[];
      }
    >();

    for (const enr of enrollments ?? []) {
      if (enr.status === "rejected") continue;
      const enrProgId = extractId(enr.programId);
      const enrTitleLower = (enr.programTitle || "").toLowerCase();

      const belongsToMe =
        (enrProgId && myProgramIds.has(enrProgId)) ||
        (enrTitleLower && myProgramTitles.has(enrTitleLower)) ||
        (enr.advisorName &&
          enr.advisorName.toLowerCase() === authName.toLowerCase());

      if (!belongsToMe) continue;

      const sEmail = (enr.studentEmail || String(enr.studentId || ""))
        .toLowerCase()
        .trim();
      if (!sEmail) continue;

      const roomId = `chat:${sEmail}::${instructorKey}`;
      const existing = map.get(sEmail);
      if (existing) {
        if (enr.programTitle && !existing.courses.includes(enr.programTitle)) {
          existing.courses.push(enr.programTitle);
        }
      } else {
        map.set(sEmail, {
          roomId,
          studentName: enr.studentName || sEmail.split("@")[0],
          studentEmail: sEmail,
          courses: enr.programTitle ? [enr.programTitle] : [],
        });
      }
    }

    return Array.from(map.values());
  }, [enrollments, programs, tutors, authEmail, authName]);

  useEffect(() => {
    if (studentThreads.length === 0) {
      setActiveRoomId("");
      return;
    }
    if (studentParam) {
      const target = studentThreads.find(
        (th) =>
          th.studentEmail.toLowerCase() === studentParam.toLowerCase() ||
          th.studentName.toLowerCase().includes(studentParam.toLowerCase()),
      );
      if (target) {
        setActiveRoomId(target.roomId);
        return;
      }
    }
    if (!studentThreads.some((th) => th.roomId === activeRoomId)) {
      setActiveRoomId(studentThreads[0].roomId);
    }
  }, [studentParam, studentThreads, activeRoomId]);

  const activeThread =
    studentThreads.find((th) => th.roomId === activeRoomId) ||
    studentThreads[0];

  const currentUser: ChatUser = {
    name: authName,
    role: "instructor",
    email: authEmail || "instructor@funandlearn.edu",
  };

  const {
    messages: realtimeMessages,
    sendMessage,
    sendTyping,
    isConnected,
    typingUser,
  } = useRealtimeChat({
    threadId: activeThread?.roomId || "empty",
    currentUser,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [realtimeMessages, typingUser]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeThread) return;
    sendMessage(inputText.trim());
    setInputText("");
    sendTyping(false);
  };

  const filteredThreads = studentThreads.filter((th) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      th.studentName.toLowerCase().includes(q) ||
      th.studentEmail.toLowerCase().includes(q) ||
      th.courses.some((c) => c.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 pb-8 font-sans">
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

      {!enrollmentsLoading && studentThreads.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-10 text-center max-w-lg mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-[#0B1E2B] font-display">
            No Enrolled Students Yet
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Students enrolled in your connected programs will automatically
            appear here for real-time chat.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-190px)] min-h-[540px]">
          {/* Left: Enrolled Students List */}
          <div className="md:col-span-4 border-r border-slate-200/80 flex flex-col h-full bg-slate-50/40">
            <div className="p-3 border-b border-slate-200/80 bg-white">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search enrolled students..."
                  className="w-full pl-8.5 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto sidebar-scroll divide-y divide-slate-100">
              {filteredThreads.map((th) => {
                const isSelected = th.roomId === activeThread?.roomId;
                return (
                  <button
                    key={th.roomId}
                    type="button"
                    onClick={() => setActiveRoomId(th.roomId)}
                    className={`w-full text-left p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-white border-l-3 border-l-[#0A5C4C]"
                        : "hover:bg-white/80"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-[#0A5C4C] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {th.studentName.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-[#0B1E2B] truncate">
                        {th.studentName}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {th.courses.join(" · ") || th.studentEmail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Conversation */}
          {activeThread ? (
            <div className="md:col-span-8 flex flex-col h-full bg-white">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#0A5C4C] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {activeThread.studentName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-sm text-[#0B1E2B]">
                      {activeThread.studentName}
                    </h2>
                    <Badge
                      variant="outline"
                      className="text-[10px] font-semibold"
                    >
                      Student
                    </Badge>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {activeThread.courses.join(" · ") ||
                      activeThread.studentEmail}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto sidebar-scroll p-5 space-y-3 bg-slate-50/30">
                {realtimeMessages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    Start chatting with {activeThread.studentName}.
                  </div>
                ) : (
                  realtimeMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.isMe ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-500">
                          {msg.isMe ? "You" : msg.senderName}
                        </span>
                        <span>·</span>
                        <span>{msg.time}</span>
                      </div>

                      <div
                        className={`max-w-md rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-2xs ${
                          msg.isMe
                            ? "bg-[#0A5C4C] text-white rounded-tr-xs"
                            : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))
                )}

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
                  onChange={(e) => {
                    setInputText(e.target.value);
                    sendTyping(e.target.value.length > 0);
                  }}
                  placeholder={`Message ${activeThread.studentName}...`}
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
              Select a student to start messaging.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function InstructorMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">
          Loading messages...
        </div>
      }
    >
      <InstructorMessagesContent />
    </Suspense>
  );
}
