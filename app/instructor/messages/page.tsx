"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { useRealtimeChat, ChatUser } from "@/hooks/useRealtimeChat";
import {
  useAllEnrollmentsQuery,
  useProfileQuery,
  useProgramsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import {
  INSTRUCTOR_MESSAGES_CONFIG,
  type InstructorStudentThread,
} from "@/constants/instructor/messages";
import { InstructorMessagesHeader } from "./(components)/InstructorMessagesHeader";
import { InstructorMessagesEmptyState } from "./(components)/InstructorMessagesEmptyState";
import { InstructorThreadList } from "./(components)/InstructorThreadList";
import { InstructorConversationPanel } from "./(components)/InstructorConversationPanel";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    const id = (val as { _id?: unknown })._id;
    if (id) return String(id);
  }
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

    const map = new Map<string, InstructorStudentThread>();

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
    email: authEmail || INSTRUCTOR_MESSAGES_CONFIG.fallbackInstructorEmail,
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
      <InstructorMessagesHeader isConnected={isConnected} />

      {!enrollmentsLoading && studentThreads.length === 0 ? (
        <InstructorMessagesEmptyState />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-190px)] min-h-[540px]">
          <InstructorThreadList
            threads={filteredThreads}
            activeRoomId={activeThread?.roomId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelect={setActiveRoomId}
          />
          <InstructorConversationPanel
            thread={activeThread}
            messages={realtimeMessages}
            typingUser={typingUser}
            inputText={inputText}
            onInputChange={(value) => {
              setInputText(value);
              sendTyping(value.length > 0);
            }}
            onSubmit={handleSendMessage}
            messagesEndRef={messagesEndRef}
          />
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
          {INSTRUCTOR_MESSAGES_CONFIG.loadingText}
        </div>
      }
    >
      <InstructorMessagesContent />
    </Suspense>
  );
}
