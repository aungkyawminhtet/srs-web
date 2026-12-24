"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Edit, ExternalLink } from "lucide-react";
import type { SubjectItem } from "@/lib/api/types";

interface HeaderProps {
  subject: SubjectItem;
  onEdit: () => void;
}

export function Header({ subject, onEdit }: HeaderProps) {
  const publicSlug = (subject.code || subject._id).toLowerCase();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/subjects"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0A5C4C] bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Subjects</span>
      </Link>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          <Edit className="w-3.5 h-3.5" />
          <span>Edit Subject</span>
        </button>

        <Link
          href={`/subjects/${encodeURIComponent(publicSlug)}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs transition-colors"
        >
          <span>Public Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
