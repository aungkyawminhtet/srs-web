"use client";

import React from "react";
import {
  Download,
  FileText,
  GraduationCap,
  Plus,
  Users,
} from "lucide-react";

interface StudentsHeaderProps {
  activeTab: "users" | "students";
  onTabChange: (tab: "users" | "students") => void;
  usersCount: number;
  canManageUsers: boolean;
  onOpenRoleDocs: () => void;
  onExportCsv: () => void;
  onOpenCreate: () => void;
}

export function StudentsHeader({
  activeTab,
  onTabChange,
  usersCount,
  canManageUsers,
  onOpenRoleDocs,
  onExportCsv,
  onOpenCreate,
}: StudentsHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            User management
          </h1>
          <button
            type="button"
            onClick={onOpenRoleDocs}
            title="View Role Information & Permissions"
            aria-label="View Role Information & Permissions"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#EAF5F2] border border-slate-200 hover:border-[#0A5C4C]/40 text-slate-600 hover:text-[#0A5C4C] text-xs font-bold shadow-2xs transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#0A5C4C]" />
            <span className="hidden sm:inline">Role Info</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl shadow-2xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Export CSV</span>
          </button>

          {canManageUsers && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add User</span>
            </button>
          )}
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80">
        <button
          type="button"
          onClick={() => onTabChange("users")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "users"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Users className="w-3.5 h-3.5 text-sky-600" />
          <span>User Accounts</span>
          <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-mono">
            {usersCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange("students")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "students"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 text-sky-600" />
          <span>Student Management</span>
        </button>
      </div>
    </>
  );
}
