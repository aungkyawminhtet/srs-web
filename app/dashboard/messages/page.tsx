"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useRealtimeChat, type ChatUser } from "@/hooks/useRealtimeChat";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import {
  useMyEnrollmentsQuery,
  useProfileQuery,
  useProgramsQuery,
  useTutorsQuery,
} from "@/hooks/api";
import { STUDENT_MESSAGES_CONFIG } from "@/constants/dashboard/messages";
import { MessagesHeader } from "./(components)/MessagesHeader";
import { MessagesEmptyState } from "./(components)/MessagesEmptyState";
import {
  MessagesThreadList,
  type AdvisorThreadItem,
} from "./(components)/MessagesThreadList";
import { MessagesChatPanel } from "./(components)/MessagesChatPanel";

const extractId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && "_id" in val && val._id) {
    return String(val._id);
  }
  return "";
};

function MessagesContent() {
  const searchParams = useSearchParams();
  const advisorParam = searchParams ? searchParams.get("advisor") : null;
  const { data: session } = useSession();

  const { data: enrollments, isLoading: enrollmentsLoading } =
    useMyEnrollmentsQuery();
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
    liveProfile?.name || session?.user?.name || storedName || "Student";
  const studentEmail = (
    liveProfile?.email ||
    session?.user?.email ||
    storedEmail ||
    ""
  )
    .toLowerCase()
    .trim();

  const advisors = useMemo<AdvisorThreadItem[]>(() => {
    const activeEnrollments = (enrollments ?? []).filter(
      (e) => e.status !== "rejected"
    );
    if (activeEnrollments.length === 0) return [];

    const tutorMap = new Map<
      string,
      Omit<AdvisorThreadItem, "sub">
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
        if (
          enrProgId &&
          (t.programIds || []).some((pid) => extractId(pid) === enrProgId)
        ) {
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
        const courseName =
          enr.programTitle ||
          prog?.title ||
          STUDENT_MESSAGES_CONFIG.defaultCourseLabel;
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
            role:
              t.title || t.role || STUDENT_MESSAGES_CONFIG.defaultAdvisorRole,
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
    email: studentEmail || STUDENT_MESSAGES_CONFIG.fallbackStudentEmail,
  };

  const currentAdvisor =
    advisors.find((a) => a.roomId === activeThread) || advisors[0];

  const { messages, sendMessage, sendTyping, isConnected, typingUser } =
    useRealtimeChat({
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
      adv.name.toLowerCase().includes(q) || adv.sub.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 pb-8 font-sans">
      <MessagesHeader isConnected={isConnected} />

      {!enrollmentsLoading && advisors.length === 0 ? (
        <MessagesEmptyState />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-210px)] min-h-[520px]">
          <MessagesThreadList
            advisors={filteredAdvisors}
            activeThread={activeThread}
            onSelectThread={setActiveThread}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <MessagesChatPanel
            currentAdvisor={currentAdvisor}
            messages={messages}
            typingUser={typingUser}
            inputText={inputText}
            onInputChange={(val) => {
              setInputText(val);
              sendTyping(val.length > 0);
            }}
            onSend={handleSend}
            messagesEndRef={messagesEndRef}
          />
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
          {STUDENT_MESSAGES_CONFIG.loadingText}
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
