"use client";

import React from "react";
import { Send } from "lucide-react";
import type { ChatMessage } from "@/lib/instructorStore";
import { STUDENT_MESSAGES_CONFIG } from "@/constants/dashboard/messages";
import type { AdvisorThreadItem } from "./MessagesThreadList";

interface MessagesChatPanelProps {
  currentAdvisor?: AdvisorThreadItem;
  messages: ChatMessage[];
  typingUser: string | null;
  inputText: string;
  onInputChange: (value: string) => void;
  onSend: (e: React.FormEvent) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export function MessagesChatPanel({
  currentAdvisor,
  messages,
  typingUser,
  inputText,
  onInputChange,
  onSend,
  messagesEndRef,
}: MessagesChatPanelProps) {
  if (!currentAdvisor) {
    return (
      <div className="lg:col-span-8 flex items-center justify-center text-xs text-slate-400">
        {STUDENT_MESSAGES_CONFIG.loadingInstructorsText}
      </div>
    );
  }

  return (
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
            Start a conversation with {currentAdvisor.name} about{" "}
            {currentAdvisor.sub}.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.isMe ? "items-end" : "items-start"
              }`}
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
        onSubmit={onSend}
        className="p-3.5 border-t border-slate-200/80 bg-white flex items-center gap-2.5"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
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
  );
}
