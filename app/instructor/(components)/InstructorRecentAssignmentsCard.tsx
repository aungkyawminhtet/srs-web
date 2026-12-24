"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { AssignmentItem } from "@/lib/api/types";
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
import { INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG } from "@/constants/instructor/overview";

interface InstructorRecentAssignmentsCardProps {
  assignments: AssignmentItem[];
  isLoading: boolean;
}

export function InstructorRecentAssignmentsCard({
  assignments,
  isLoading,
}: InstructorRecentAssignmentsCardProps) {
  const pagination = usePagination(assignments, 50);
  const recentAssignments = pagination.pageItems;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#0B1E2B]">
          {INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG.title}
        </h2>
        <Link
          href={INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG.openAllHref}
          className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
        >
          <span>{INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG.openAllLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <Table className="w-full text-left">
        <TableHeader>
          <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
            {INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG.headers.map((header) => (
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
                {INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG.emptyText}
              </TableCell>
            </TableRow>
          ) : (
            recentAssignments.map((asg) => (
              <TableRow key={asg._id} className="hover:bg-slate-50/60">
                <TableCell className="py-3 px-4">
                  <Link
                    href={INSTRUCTOR_RECENT_ASSIGNMENTS_CONFIG.openAllHref}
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
