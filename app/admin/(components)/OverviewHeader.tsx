"use client";

import React from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { canAccessAdminPath, getStaffRoleMeta } from "@/lib/permissions";
import { OVERVIEW_LABELS } from "@/constants/admin/overview";

interface OverviewHeaderProps {
  activeRole: string;
  canReadStudents: boolean;
}

export function OverviewHeader({
  activeRole,
  canReadStudents,
}: OverviewHeaderProps) {
  const roleMeta = getStaffRoleMeta(activeRole);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          {OVERVIEW_LABELS.title}
        </h1>
        <Badge
          variant="outline"
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${roleMeta.badgeClass}`}
        >
          {roleMeta.label}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {canReadStudents && (
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
          >
            <Users className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>User Management</span>
          </Link>
        )}
        {canAccessAdminPath(activeRole, "/admin/programs") && (
          <Link
            href="/admin/programs"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Program</span>
          </Link>
        )}
        {canAccessAdminPath(activeRole, "/admin/subjects") && (
          <Link
            href="/admin/subjects"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Subject</span>
          </Link>
        )}
        {canAccessAdminPath(activeRole, "/admin/tutors") && (
          <Link
            href="/admin/tutors"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Tutor</span>
          </Link>
        )}
      </div>
    </div>
  );
}
