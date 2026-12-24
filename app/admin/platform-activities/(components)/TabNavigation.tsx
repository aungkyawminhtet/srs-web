"use client";

import React from "react";
import { Calendar, PhoneCall, Trophy } from "lucide-react";
import type { PlatformActivityTab } from "@/constants/admin/platform-activities";

interface PlatformTabNavigationProps {
  activeTab: PlatformActivityTab;
  activitiesCount: number;
  achievementsCount: number;
  onTabChange: (tab: PlatformActivityTab) => void;
}

export function PlatformTabNavigation({
  activeTab,
  activitiesCount,
  achievementsCount,
  onTabChange,
}: PlatformTabNavigationProps) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2.5 overflow-x-auto">
      <button
        type="button"
        onClick={() => onTabChange("activity")}
        className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
          activeTab === "activity"
            ? "bg-[#0B1E2B] text-white shadow-2xs"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        <Calendar className="w-3.5 h-3.5" />
        <span>Activities ({activitiesCount})</span>
      </button>

      <button
        type="button"
        onClick={() => onTabChange("achievement")}
        className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
          activeTab === "achievement"
            ? "bg-[#0B1E2B] text-white shadow-2xs"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        <Trophy className="w-3.5 h-3.5" />
        <span>Achievements ({achievementsCount})</span>
      </button>

      <button
        type="button"
        onClick={() => onTabChange("contact")}
        className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
          activeTab === "contact"
            ? "bg-[#0B1E2B] text-white shadow-2xs"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        <PhoneCall className="w-3.5 h-3.5" />
        <span>Contact Info</span>
      </button>
    </div>
  );
}
