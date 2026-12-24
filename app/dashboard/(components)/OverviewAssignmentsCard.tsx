"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
import type { AssignmentItem } from "@/lib/api/types";
import { OVERVIEW_ASSIGNMENTS_CARD_CONFIG } from "@/constants/dashboard/overview";

interface OverviewAssignmentsCardProps {
  assignments: AssignmentItem[];
  isLoading: boolean;
}

export function OverviewAssignmentsCard({
  assignments,
  isLoading,
}: OverviewAssignmentsCardProps) {
  const pagination = usePagination(assignments, 50);

  return (
    <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 font-display">
          {OVERVIEW_ASSIGNMENTS_CARD_CONFIG.title}
        </h2>
        <Link
          href={OVERVIEW_ASSIGNMENTS_CARD_CONFIG.viewAllHref}
          className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
        >
          <span>{OVERVIEW_ASSIGNMENTS_CARD_CONFIG.viewAllLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <Table className="text-xs">
        <TableHeader className="bg-slate-50/70">
          <TableRow>
            <TableHead className="py-3 px-4 font-bold text-slate-500">
              {OVERVIEW_ASSIGNMENTS_CARD_CONFIG.headers[0]}
            </TableHead>
            <TableHead className="py-3 px-3 font-bold text-slate-500">
              {OVERVIEW_ASSIGNMENTS_CARD_CONFIG.headers[1]}
            </TableHead>
            <TableHead className="py-3 px-4 text-right font-bold text-slate-500">
              {OVERVIEW_ASSIGNMENTS_CARD_CONFIG.headers[2]}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="py-3.5 px-4">
                  <Skeleton className="h-4 w-44" />
                </TableCell>
                <TableCell className="py-3.5 px-3">
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell className="py-3.5 px-4 text-right">
                  <Skeleton className="h-5 w-16 ml-auto rounded-full" />
                </TableCell>
              </TableRow>
            ))
          ) : assignments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="py-8 text-center text-slate-400">
                {OVERVIEW_ASSIGNMENTS_CARD_CONFIG.emptyText}
              </TableCell>
            </TableRow>
          ) : (
            pagination.pageItems.map((asg) => (
              <TableRow key={asg._id}>
                <TableCell className="py-3.5 px-4">
                  <Link
                    href={`/dashboard/assignments/${asg._id}`}
                    className="font-bold text-slate-900 hover:text-[#0A5C4C] truncate max-w-[200px] block transition-colors"
                  >
                    {asg.title}
                  </Link>
                  <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                    {asg.courseTitle || asg.course}
                  </div>
                </TableCell>
                <TableCell className="py-3.5 px-3 text-slate-600">
                  {asg.dueDate}
                </TableCell>
                <TableCell className="py-3.5 px-4 text-right">
                  <Badge
                    variant="outline"
                    className={
                      asg.status === "done" ||
                      asg.status === "submitted" ||
                      asg.status === "graded"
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
