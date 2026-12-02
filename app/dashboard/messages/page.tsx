"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, Send, MessageSquare, GraduationCap } from "lucide-react";
import { useRealtimeChat, ChatUser } from "@/hooks/useRealtimeChat";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import {
  useMyEnrollmentsQuery,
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

function MessagesContent() {
  const searchParams = useSearchParams();
  const advisorParam = searchParams ? searchParams.get("advisor") : null;
  const { data: session } = useSession();

  const { data: enrollments, isLoading: enrollmentsLoading } = useMyEnrollmentsQuery();
  const { data: programs } = useProgramsQuery({ all: "true" });
  const { data: tutors } = useTutorsQuery({ all: "true" });
  const [hasToken, setHasToken] = useState(false);
  const [storedName, setStoredName] = useState("");
  const [storedEmail, setStoredEmail] = useState("");
  const [activeThread, setActiveThread] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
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

  const studentName =
    liveProfile?.name ||
    session?.user?.name ||
    storedName ||
    "Student";
  const studentEmail = (
    liveProfile?.email ||
    session?.user?.email ||
    storedEmail ||
    ""
  )
    .toLowerCase()
    .trim();

  // Only show instructors connected to the student's enrolled program(s)
  const advisors = useMemo(() => {
    const activeEnrollments = (enrollments ?? []).filter(
      (e) => e.status !== "rejected"
    );
    if (activeEnrollments.length === 0) return [];

    const tutorMap = new Map<
      string,
      {
        id: string;
        roomId: string;
        name: string;
        email: string;
        role: string;
        courses: string[];
        avatar: string;
      }
    >();

    for (const enr of activeEnrollments) {
      const resolvedStudentKey = (
        enr.studentEmail ||
        studentEmail ||
        String(enr.studentId || "student")
      )
        .toLowerCase()
        .trim();
      const enrProgId = extractId(enr.programId);
      const prog = (programs ?? []).find(
        (p) => p._id === enrProgId || p.title === enr.programTitle
      );

      const progInstructorIds = new Set(
        [
          extractId(prog?.tutorId),
          ...(prog?.instructorIds || []).map(extractId),
        ].filter(Boolean)
      );

      const matchedTutors = (tutors ?? []).filter((t) => {
        if (progInstructorIds.has(t._id)) return true;
        if (enrProgId && (t.programIds || []).some((pid) => extractId(pid) === enrProgId)) {
          return true;
        }
        if (
          enr.advisorName &&
          t.name.toLowerCase() === enr.advisorName.toLowerCase()
        ) {
          return true;
        }
        if (
          prog?.tutorName &&
          t.name.toLowerCase() === prog.tutorName.toLowerCase()
        ) {
          return true;
        }
        return false;
      });

      for (const t of matchedTutors) {
        const tutorKey = (t.email || t._id).toLowerCase().trim();
        const existing = tutorMap.get(t._id);
        const courseName = enr.programTitle || prog?.title || "Enrolled Course";
        if (existing) {
          if (!existing.courses.includes(courseName)) {
            existing.courses.push(courseName);
          }
        } else {
          tutorMap.set(t._id, {
            id: t._id,
            roomId: `chat:${resolvedStudentKey}::${tutorKey}`,
            name: t.name,
            email: t.email || "",
            role: t.title || t.role || "Course Instructor",
            courses: [courseName],
            avatar: t.avatar || "",
          });
        }
      }
    }

    return Array.from(tutorMap.values()).map((item) => ({
      ...item,
      sub: item.courses.join(" · "),
    }));
  }, [enrollments, programs, tutors, studentEmail]);

  useEffect(() => {
    if (advisors.length === 0) {
      setActiveThread("");
      return;
    }
    if (advisorParam) {
      const match = advisors.find((a) =>
        a.name.toLowerCase().includes(advisorParam.toLowerCase())
      );
      if (match) {
        setActiveThread(match.roomId);
        return;
      }
    }
    if (!advisors.some((a) => a.roomId === activeThread)) {
      setActiveThread(advisors[0].roomId);
    }
  }, [advisorParam, advisors, activeThread]);

  const currentUser: ChatUser = {
    name: studentName,
    role: "student",
    email: studentEmail || "student@funandlearn.edu",
  };

  const currentAdvisor = advisors.find((a) => a.roomId === activeThread) || advisors[0];

  const {
    messages,
    sendMessage,
    sendTyping,
    isConnected,
    typingUser,
  } = useRealtimeChat({
    threadId: currentAdvisor?.roomId || "empty",
    currentUser,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentAdvisor) return;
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

      {!enrollmentsLoading && advisors.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-10 sm:p-14 text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-[#0B1E2B] font-display">
            No Course Instructors Connected Yet
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Enroll in a program first. Once enrolled, your course instructor will automatically appear here so you can chat directly in real time.
          </p>
          <Link
            href="/dashboard/enrollment"
            className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-colors"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Enroll in a Program</span>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-210px)] min-h-[520px]">
          {/* Left Thread List: Enrolled Course Instructors Only */}
          <div className="lg:col-span-4 border-r border-slate-200/80 flex flex-col bg-slate-50/40">
            <div className="p-4 border-b border-slate-100">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your course instructors..."
                  className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-1.5">
              {filteredAdvisors.map((adv) => {
                const isSelected = activeThread === adv.roomId;
                return (
                  <button
                    key={adv.id}
                    type="button"
                    onClick={() => setActiveThread(adv.roomId)}
                    className={`w-full text-left p-3 rounded-2xl transition-all flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? "bg-[#EAF5F2] border border-[#0A5C4C]/20"
                        : "hover:bg-white border border-transparent"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-[#0A5C4C] text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                      {adv.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={adv.avatar}
                          alt={adv.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{adv.name.slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {adv.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {adv.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Active Thread */}
          {currentAdvisor ? (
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
                  <div className="text-sm font-bold text-slate-900">
                    {currentAdvisor.name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {currentAdvisor.role} · {currentAdvisor.sub}
                  </div>
                </div>
              </div>

              <div className="flex-1 p-5 overflow-y-auto sidebar-scroll space-y-3.5 bg-slate-50/20">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    Start a conversation with {currentAdvisor.name} about {currentAdvisor.sub}.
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
                  <div className="text-xs text-slate-400 italic">
                    {typingUser} is typing...
                  </div>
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
          ) : (
            <div className="lg:col-span-8 flex items-center justify-center text-xs text-slate-400">
              Loading your course instructors...
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">
          Loading messages...
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
