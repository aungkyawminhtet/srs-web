import React from "react";
import { Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ChatMessage } from "@/lib/instructorStore";
import {
  INSTRUCTOR_MESSAGES_CONFIG,
  INSTRUCTOR_MESSAGES_EXTRA_COPY,
  type InstructorStudentThread,
} from "@/constants/instructor/messages";

interface InstructorConversationPanelProps {
  thread?: InstructorStudentThread;
  messages: ChatMessage[];
  typingUser?: string | null;
  inputText: string;
  onInputChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export function InstructorConversationPanel({
  thread,
  messages,
  typingUser,
  inputText,
  onInputChange,
  onSubmit,
  messagesEndRef,
}: InstructorConversationPanelProps) {
  if (!thread) {
    return (
      <div className="md:col-span-8 flex items-center justify-center text-sm text-slate-400">
        {INSTRUCTOR_MESSAGES_CONFIG.selectStudentPrompt}
      </div>
    );
  }

  return (
    <div className="md:col-span-8 flex flex-col h-full bg-white">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#0A5C4C] text-white flex items-center justify-center font-bold text-xs shrink-0">
          {thread.studentName.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-sm text-[#0B1E2B]">
              {thread.studentName}
            </h2>
            <Badge variant="outline" className="text-[10px] font-semibold">
              {INSTRUCTOR_MESSAGES_CONFIG.studentRoleBadge}
            </Badge>
          </div>
          <div className="text-[11px] text-slate-400">
            {thread.courses.join(" · ") || thread.studentEmail}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto sidebar-scroll p-5 space-y-3 bg-slate-50/30">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            {INSTRUCTOR_MESSAGES_EXTRA_COPY.emptyConversationPrefix}{" "}
            {thread.studentName}.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.isMe ? "items-end" : "items-start"}`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-500">
                  {msg.isMe
                    ? INSTRUCTOR_MESSAGES_EXTRA_COPY.youLabel
                    : msg.senderName}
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
            {typingUser} {INSTRUCTOR_MESSAGES_EXTRA_COPY.typingSuffix}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="p-3.5 bg-white border-t border-slate-100 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder={`${INSTRUCTOR_MESSAGES_EXTRA_COPY.messageInputPrefix} ${thread.studentName}...`}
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
  );
}
