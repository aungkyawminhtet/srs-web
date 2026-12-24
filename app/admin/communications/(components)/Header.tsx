"use client";

import React from "react";
import { Plus } from "lucide-react";
import { COMMUNICATION_EMPTY_COPY } from "@/constants/admin/communications";

interface CommunicationsHeaderProps {
  onComposeClick: () => void;
}

export function CommunicationsHeader({
  onComposeClick,
}: CommunicationsHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
        {COMMUNICATION_EMPTY_COPY.pageTitle}
      </h1>
      <button
        type="button"
        onClick={onComposeClick}
        className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>{COMMUNICATION_EMPTY_COPY.newMessageButton}</span>
      </button>
    </div>
  );
}
