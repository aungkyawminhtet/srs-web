"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  Calendar,
  FileCheck2,
  CheckCircle2,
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
import {
  useMyEnrollmentsQuery,
  useWeeklyScheduleQuery,
  useMyAssignmentsQuery,
} from "@/hooks/api";

export default function StudentDashboardPage() {
  const { data: enrollments, isLoading: enrollmentsLoading } = useMyEnrollmentsQuery();
  const { data: schedules, isLoading: schedulesLoading } = useWeeklyScheduleQuery();
  const { data: assignments, isLoading: assignmentsLoading } = useMyAssignmentsQuery();

  const enrolledList = enrollments ?? [];
  const scheduleList = schedules ?? [];
  const assignmentList = assignments ?? [];

  const coursesPagination = usePagination(enrolledList, 50);
  const assignmentsPagination = usePagination(assignmentList, 50);

  const pendingAssignments = assignmentList.filter(
    (a) => a.status === "assigned" || a.status === "pending" || a.status === "missing" || a.status === "late"
  );
  const completedAssignments = assignmentList.filter(
    (a) => a.status === "done" || a.status === "submitted" || a.status === "graded"
  );

  const kpis = [
    {
      label: "Enrolled Courses",
      value: enrolledList.length,
      loading: enrollmentsLoading,
      href: "/dashboard/my-learning",
      icon: GraduationCap,
    },
    {
      label: "Scheduled Classes",
      value: scheduleList.length,
      loading: schedulesLoading,
      href: "/dashboard/schedule",
      icon: Calendar,
    },
    {
      label: "Pending Assignments",
      value: pendingAssignments.length,
      loading: assignmentsLoading,
      href: "/dashboard/assignments",
      icon: FileCheck2,
    },
    {
      label: "Completed Work",
      value: completedAssignments.length,
      loading: assignmentsLoading,
      href: "/dashboard/assignments",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Dashboard
        </h1>

        <Link
          href="/dashboard/enrollment"
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Enroll Course</span>
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:border-[#0A5C4C]/40 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">{item.label}</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#0A5C4C] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              {item.loading ? (
                <Skeleton className="h-8 w-14" />
              ) : (
                <div className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
                  {item.value}
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {/* Two Clean Tables: My Courses & Upcoming Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Enrolled Courses */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 font-display">My Courses</h2>
            <Link
              href="/dashboard/my-learning"
              className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Table className="text-xs">
            <TableHeader className="bg-slate-50/70">
              <TableRow>
                <TableHead className="py-3 px-4 font-bold text-slate-500">Program</TableHead>
                <TableHead className="py-3 px-3 font-bold text-slate-500">Advisor</TableHead>
                <TableHead className="py-3 px-4 text-right font-bold text-slate-500">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollmentsLoading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell className="py-3.5 px-3"><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className="py-3.5 px-4 text-right"><Skeleton className="h-5 w-16 ml-auto rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : enrolledList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-slate-400">
                    No enrolled courses yet.{" "}
                    <Link href="/dashboard/enrollment" className="text-[#0A5C4C] font-bold hover:underline">
                      Enroll now →
                    </Link>
                  </TableCell>
                </TableRow>
              ) : (
                coursesPagination.pageItems.map((enr) => (
                  <TableRow key={enr._id}>
                    <TableCell className="py-3.5 px-4 font-bold text-slate-900">
                      {enr.programTitle}
                    </TableCell>
                    <TableCell className="py-3.5 px-3 text-slate-600">
                      {enr.advisorName || "Assigned Advisor"}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Badge
                        variant="outline"
                        className={
                          enr.status === "approved"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                            : enr.status === "rejected"
                            ? "bg-rose-50 text-rose-700 border-rose-200 capitalize"
                            : "bg-amber-50 text-amber-800 border-amber-200 capitalize"
                        }
                      >
                        {enr.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <TablePagination
            page={coursesPagination.page}
            pageSize={coursesPagination.pageSize}
            total={coursesPagination.total}
            totalPages={coursesPagination.totalPages}
            onPageChange={coursesPagination.setPage}
            onPageSizeChange={coursesPagination.setPageSize}
          />
        </div>

        {/* Assignments */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 font-display">Assignments</h2>
            <Link
              href="/dashboard/assignments"
              className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
            >
              <span>Open all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Table className="text-xs">
            <TableHeader className="bg-slate-50/70">
              <TableRow>
                <TableHead className="py-3 px-4 font-bold text-slate-500">Task</TableHead>
                <TableHead className="py-3 px-3 font-bold text-slate-500">Due</TableHead>
                <TableHead className="py-3 px-4 text-right font-bold text-slate-500">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignmentsLoading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-44" /></TableCell>
                    <TableCell className="py-3.5 px-3"><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell className="py-3.5 px-4 text-right"><Skeleton className="h-5 w-16 ml-auto rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : assignmentList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-slate-400">
                    No assignments posted yet.
                  </TableCell>
                </TableRow>
              ) : (
                assignmentsPagination.pageItems.map((asg) => (
                  <TableRow key={asg._id}>
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 truncate max-w-[200px]">{asg.title}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                        {asg.courseTitle || asg.course}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-3 text-slate-600">{asg.dueDate}</TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Badge
                        variant="outline"
                        className={
                          asg.status === "done" || asg.status === "submitted" || asg.status === "graded"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 capitalize"
                            : "bg-amber-50 text-amber-800 border-amber-200 capitalize"
                        }
                      >
                        {asg.grade ? `Score: ${asg.grade}` : asg.status}
                      </Badge>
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
