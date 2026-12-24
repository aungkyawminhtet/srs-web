import React from "react";
import { INSTRUCTOR_MESSAGES_CONFIG } from "@/constants/instructor/messages";

interface InstructorMessagesHeaderProps {
  isConnected: boolean;
}

export function InstructorMessagesHeader({
  isConnected,
}: InstructorMessagesHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {INSTRUCTOR_MESSAGES_CONFIG.title}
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
        {isConnected
          ? INSTRUCTOR_MESSAGES_CONFIG.liveLabel
          : INSTRUCTOR_MESSAGES_CONFIG.offlineLabel}
      </span>
    </div>
  );
}
