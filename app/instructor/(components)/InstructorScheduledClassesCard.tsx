"use client";

import React from "react";
import type { ScheduleItem } from "@/lib/api/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  INSTRUCTOR_DAY_NAMES,
  INSTRUCTOR_SCHEDULED_CLASSES_CONFIG,
} from "@/constants/instructor/overview";

interface InstructorScheduledClassesCardProps {
  schedules: ScheduleItem[];
  isLoading: boolean;
}

export function InstructorScheduledClassesCard({
  schedules,
  isLoading,
}: InstructorScheduledClassesCardProps) {
  const pagination = usePagination(schedules, 50);
  const upcomingLessons = pagination.pageItems;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#0B1E2B]">
          {INSTRUCTOR_SCHEDULED_CLASSES_CONFIG.title}
        </h2>
        <span className="text-xs text-slate-400">
          {schedules.length} total
        </span>
      </div>

      <Table className="w-full text-left">
        <TableHeader>
          <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
            {INSTRUCTOR_SCHEDULED_CLASSES_CONFIG.headers.map((header) => (
              <TableHead
                key={header}
                className="py-3 px-4 font-bold text-slate-500"
              >
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-100 text-xs">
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
                {INSTRUCTOR_SCHEDULED_CLASSES_CONFIG.emptyText}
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
                    {INSTRUCTOR_DAY_NAMES[les.dayIndex || 1] || les.dayLabel}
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
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
