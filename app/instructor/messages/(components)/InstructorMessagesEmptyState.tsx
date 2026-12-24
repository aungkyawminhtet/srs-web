import React from "react";
import { MessageSquare } from "lucide-react";
import { INSTRUCTOR_MESSAGES_CONFIG } from "@/constants/instructor/messages";

export function InstructorMessagesEmptyState() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-10 text-center max-w-lg mx-auto space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center mx-auto">
        <MessageSquare className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-black text-[#0B1E2B] font-display">
        {INSTRUCTOR_MESSAGES_CONFIG.emptyTitle}
      </h2>
      <p className="text-xs sm:text-sm text-slate-500">
        {INSTRUCTOR_MESSAGES_CONFIG.emptyDescription}
      </p>
    </div>
  );
}
