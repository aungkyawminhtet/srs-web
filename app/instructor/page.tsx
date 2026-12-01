"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  FileCheck2,
  Users,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import { useInstructorScope } from "@/hooks/useInstructorScope";

const DAY_NAMES: Record<number, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

export default function InstructorDashboardPage() {
  const { myPrograms, mySchedules, myAssignments, myEnrollments, isLoading } =
    useInstructorScope();

  const uniqueStudentsCount = new Set(
    myEnrollments.map((e) =>
      (e.studentEmail || String(e.studentId || "")).toLowerCase(),
    ),
  ).size;

  const kpis = [
    {
      label: "My Courses",
      value: myPrograms.length,
      loading: isLoading,
      href: "/instructor/courses",
      icon: BookOpen,
    },
    {
      label: "Enrolled Students",
      value: uniqueStudentsCount,
      loading: isLoading,
      href: "/instructor/messages",
      icon: Users,
    },
    {
      label: "Scheduled Classes",
      value: mySchedules.length,
      loading: isLoading,
      href: "/instructor/courses",
      icon: Calendar,
    },
    {
      label: "Assignments",
      value: myAssignments.length,
      loading: isLoading,
      href: "/instructor/assignments",
      icon: FileCheck2,
    },
  ];

  const lessonsPagination = usePagination(mySchedules, 50);
  const assignmentsPagination = usePagination(myAssignments, 50);
  const upcomingLessons = lessonsPagination.pageItems;
  const recentAssignments = assignmentsPagination.pageItems;

  return (
    <div className="space-y-6 pb-12 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Overview
        </h1>

        <div className="flex items-center gap-2">
          <Link
            href="/instructor/courses"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>My Courses</span>
          </Link>
          <Link
            href="/instructor/assignments"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post Assignment</span>
          </Link>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-[#0A5C4C]/40 hover:shadow-sm transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {item.label}
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              {item.loading ? (
                <Skeleton className="h-8 w-16 mt-1" />
              ) : (
                <div className="flex items-end justify-between">
                  <span className="text-3xl font-black text-[#0B1E2B] font-display">
                    {item.value}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#0A5C4C] transition-colors" />
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {!isLoading && myPrograms.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-xs text-slate-600">
          <div className="font-bold text-slate-900 text-sm">
            No programs connected to your instructor account yet
          </div>
          <p className="mt-1 text-slate-500">
            Once an administrator connects your account to a Program in Admin →
            Tutors, your courses, schedules, enrolled students, and assignments
            will appear here automatically.
          </p>
        </div>
      )}

      {/* Scheduled Classes & Recent Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B1E2B]">
              My Scheduled Classes
            </h2>
            <span className="text-xs text-slate-400">
              {mySchedules.length} total
            </span>
          </div>

          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3 px-4 font-bold text-slate-500">
                  Course
                </TableHead>
                <TableHead className="py-3 px-4 font-bold text-slate-500">
                  Schedule
                </TableHead>
                <TableHead className="py-3 px-4 font-bold text-slate-500">
                  Room
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-700 text-xs">
              {isLoading ? (
                Array.from({ length: 2 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3 px-4">
                      <Skeleton className="h-4 w-36" />
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                  </TableRow>
                ))
              ) : upcomingLessons.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="py-10 text-center text-slate-400"
                  >
                    No scheduled classes yet.
                  </TableCell>
                </TableRow>
              ) : (
                upcomingLessons.map((les) => (
                  <TableRow key={les._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-3 px-4">
                      <div className="font-bold text-slate-900">
                        {les.courseTitle}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {les.courseCode}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-slate-700">
                      <div className="font-semibold">
                        {DAY_NAMES[les.dayIndex || 1] || les.dayLabel}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {les.startTime} – {les.endTime}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-slate-600">
                      {les.buildingRoom}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <TablePagination
            page={lessonsPagination.page}
            pageSize={lessonsPagination.pageSize}
            total={lessonsPagination.total}
            totalPages={lessonsPagination.totalPages}
            onPageChange={lessonsPagination.setPage}
            onPageSizeChange={lessonsPagination.setPageSize}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B1E2B]">
              Recent Assignments
            </h2>
            <Link
              href="/instructor/assignments"
              className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
            >
              <span>Open Classwork</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3 px-4 font-bold text-slate-500">
                  Assignment
                </TableHead>
                <TableHead className="py-3 px-4 font-bold text-slate-500">
                  Turned In
                </TableHead>
                <TableHead className="py-3 px-4 font-bold text-slate-500">
                  Due
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-700 text-xs">
              {isLoading ? (
                Array.from({ length: 2 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3 px-4">
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  </TableRow>
                ))
              ) : recentAssignments.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="py-10 text-center text-slate-400"
                  >
                    No assignments posted yet.
                  </TableCell>
                </TableRow>
              ) : (
                recentAssignments.map((asg) => (
                  <TableRow key={asg._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-3 px-4">
                      <Link
                        href="/instructor/assignments"
                        className="font-bold text-slate-900 hover:text-[#0A5C4C]"
                      >
                        {asg.title}
                      </Link>
                      <div className="text-[11px] text-slate-500">
                        {asg.courseTitle || asg.course}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-semibold"
                      >
                        {asg.submissions?.length ?? 0} submitted
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-slate-600">
                      {asg.dueDate}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <TablePagination
            page={assignmentsPagination.page}
            pageSize={assignmentsPagination.pageSize}
            total={assignmentsPagination.total}
            totalPages={assignmentsPagination.totalPages}
            onPageChange={assignmentsPagination.setPage}
            onPageSizeChange={assignmentsPagination.setPageSize}
          />
        </div>
      </div>
    </div>
  );
}
