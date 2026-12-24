"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  MessageSquare,
  Phone,
  User as UserIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface StudentDetailHeaderProps {
  studentName: string;
  studentIdCode: string;
  status: string;
  studentAvatar: string;
  studentEmail: string;
  studentPhone: string;
  studentGrade: string;
  fbMessengerName: string;
  coursesCount: number;
  avgProgress: number;
  certsCount: number;
  totalPaid: number;
}

export function StudentDetailHeader({
  studentName,
  studentIdCode,
  status,
  studentAvatar,
  studentEmail,
  studentPhone,
  studentGrade,
  fbMessengerName,
  coursesCount,
  avgProgress,
  certsCount,
  totalPaid,
}: StudentDetailHeaderProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/students?tab=students"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-sky-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Student Management</span>
        </Link>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-sky-100 text-sky-700 font-black text-xl flex items-center justify-center shrink-0 border-2 border-sky-50 shadow-xs">
              {studentAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={studentAvatar}
                  alt={studentName}
                  className="w-full h-full object-cover"
                />
              ) : (
                studentName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-[#0B1E2B] font-display truncate">
                  {studentName}
                </h1>
                {studentIdCode && (
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-mono text-[11px] font-bold">
                    {studentIdCode}
                  </span>
                )}
                <Badge
                  variant="outline"
                  className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize text-[11px]"
                >
                  {status}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1.5">
                {studentEmail && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {studentEmail}
                  </span>
                )}
                {studentPhone !== "—" && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {studentPhone}
                  </span>
                )}
                {studentGrade !== "—" && (
                  <span className="inline-flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                    {studentGrade}
                  </span>
                )}
                {fbMessengerName && (
                  <span className="inline-flex items-center gap-1.5 text-sky-700 font-semibold">
                    <MessageSquare className="w-3.5 h-3.5" />
                    FB: {fbMessengerName}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/70">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                Courses
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-white font-display">
                {coursesCount}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-800/60">
              <div className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400">
                Avg Progress
              </div>
              <div className="text-lg font-black text-sky-700 dark:text-sky-200 font-mono">
                {avgProgress}%
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-800/60">
              <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                Certificates
              </div>
              <div className="text-lg font-black text-amber-700 dark:text-amber-300 font-display">
                {certsCount}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/60">
              <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                Total Paid
              </div>
              <div className="text-base font-black text-emerald-800 dark:text-emerald-300 font-mono">
                {totalPaid.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
