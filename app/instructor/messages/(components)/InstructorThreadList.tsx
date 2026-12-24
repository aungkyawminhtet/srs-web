import React from "react";
import { Search } from "lucide-react";
import {
  INSTRUCTOR_MESSAGES_CONFIG,
  type InstructorStudentThread,
} from "@/constants/instructor/messages";

interface InstructorThreadListProps {
  threads: InstructorStudentThread[];
  activeRoomId?: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelect: (roomId: string) => void;
}

export function InstructorThreadList({
  threads,
  activeRoomId,
  searchQuery,
  onSearchChange,
  onSelect,
}: InstructorThreadListProps) {
  return (
    <div className="md:col-span-4 border-r border-slate-200/80 flex flex-col h-full bg-slate-50/40">
      <div className="p-3 border-b border-slate-200/80 bg-white">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={INSTRUCTOR_MESSAGES_CONFIG.searchPlaceholder}
            className="w-full pl-8.5 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto sidebar-scroll divide-y divide-slate-100">
        {threads.map((th) => {
          const isSelected = th.roomId === activeRoomId;
          return (
            <button
              key={th.roomId}
              type="button"
              onClick={() => onSelect(th.roomId)}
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
  );
}
