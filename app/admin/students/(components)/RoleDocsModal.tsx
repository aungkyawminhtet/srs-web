"use client";

import React from "react";
import { FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  MANAGEABLE_ACCOUNT_ROLES,
  getAccountRoleMeta,
} from "@/lib/permissions";
import {
  ACCESS_MATRIX_HEADERS,
  ACCESS_MATRIX_ROWS,
} from "@/constants/admin/students";

interface RoleDocsModalProps {
  open: boolean;
  onClose: () => void;
}

export function RoleDocsModal({ open, onClose }: RoleDocsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative my-8 max-h-[88vh] overflow-y-auto animate-in fade-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[#0B1E2B] font-display">
                Role Information &amp; Access Guide
              </h2>
              <p className="text-xs text-slate-500">
                All newly registered accounts default to{" "}
                <strong>Student</strong>. Administrators can reassign roles
                anytime using the Role dropdown.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-3">
          {MANAGEABLE_ACCOUNT_ROLES.map((rKey) => {
            const meta = getAccountRoleMeta(rKey);
            return (
              <div
                key={rKey}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </Badge>
                    <span className="text-[11px] font-bold text-slate-600">
                      {meta.levelLabel}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {meta.scopeSummary}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {meta.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {meta.moduleBadges.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border border-slate-200/80 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200/80 font-mono uppercase text-slate-500">
                <tr>
                  {ACCESS_MATRIX_HEADERS.map((header) => (
                    <th key={header} className="py-2.5 px-3 font-bold">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ACCESS_MATRIX_ROWS.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3 font-bold text-slate-800">
                      {row.capability}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {row.student}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#0A5C4C]">
                      {row.admin}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {row.coordinator}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {row.finance}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {row.content}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
