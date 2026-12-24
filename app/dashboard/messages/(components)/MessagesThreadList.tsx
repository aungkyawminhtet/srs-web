"use client";

import React from "react";
import { Search } from "lucide-react";
import { STUDENT_MESSAGES_CONFIG } from "@/constants/dashboard/messages";

export interface AdvisorThreadItem {
  id: string;
  roomId: string;
  name: string;
  email: string;
  role: string;
  courses: string[];
  avatar: string;
  sub: string;
}

interface MessagesThreadListProps {
  advisors: AdvisorThreadItem[];
  activeThread: string;
  onSelectThread: (roomId: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function MessagesThreadList({
  advisors,
  activeThread,
  onSelectThread,
  searchQuery,
  onSearchChange,
}: MessagesThreadListProps) {
  return (
    <div className="lg:col-span-4 border-r border-slate-200/80 flex flex-col bg-slate-50/40">
      <div className="p-4 border-b border-slate-100">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={STUDENT_MESSAGES_CONFIG.searchPlaceholder}
            className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0A5C4C]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-1.5">
        {advisors.map((adv) => {
          const isSelected = activeThread === adv.roomId;
          return (
            <button
              key={adv.id}
              type="button"
              onClick={() => onSelectThread(adv.roomId)}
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
  );
}
