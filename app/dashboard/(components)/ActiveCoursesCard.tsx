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
import type { EnrollmentItem } from "@/lib/api/types";
import { ACTIVE_COURSES_CARD_CONFIG } from "@/constants/dashboard/overview";

interface ActiveCoursesCardProps {
  enrollments: EnrollmentItem[];
  isLoading: boolean;
}

export function ActiveCoursesCard({
  enrollments,
  isLoading,
}: ActiveCoursesCardProps) {
  const pagination = usePagination(enrollments, 50);

  return (
    <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 font-display">
          {ACTIVE_COURSES_CARD_CONFIG.title}
        </h2>
        <Link
          href={ACTIVE_COURSES_CARD_CONFIG.viewAllHref}
          className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
        >
          <span>{ACTIVE_COURSES_CARD_CONFIG.viewAllLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <Table className="text-xs">
        <TableHeader className="bg-slate-50/70">
          <TableRow>
            <TableHead className="py-3 px-4 font-bold text-slate-500">
              {ACTIVE_COURSES_CARD_CONFIG.headers[0]}
            </TableHead>
            <TableHead className="py-3 px-3 font-bold text-slate-500">
              {ACTIVE_COURSES_CARD_CONFIG.headers[1]}
            </TableHead>
            <TableHead className="py-3 px-4 text-right font-bold text-slate-500">
              {ACTIVE_COURSES_CARD_CONFIG.headers[2]}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="py-3.5 px-4">
                  <Skeleton className="h-4 w-40" />
                </TableCell>
                <TableCell className="py-3.5 px-3">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="py-3.5 px-4 text-right">
                  <Skeleton className="h-5 w-16 ml-auto rounded-full" />
                </TableCell>
              </TableRow>
            ))
          ) : enrollments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="py-8 text-center text-slate-400">
                {ACTIVE_COURSES_CARD_CONFIG.emptyText}{" "}
                <Link
                  href={ACTIVE_COURSES_CARD_CONFIG.emptyCtaHref}
                  className="text-[#0A5C4C] font-bold hover:underline"
                >
                  {ACTIVE_COURSES_CARD_CONFIG.emptyCtaLabel}
                </Link>
              </TableCell>
            </TableRow>
          ) : (
            pagination.pageItems.map((enr) => (
              <TableRow key={enr._id}>
                <TableCell className="py-3.5 px-4 font-bold text-slate-900">
                  <Link
                    href={`/dashboard/my-learning/${enr._id}`}
                    className="hover:text-[#0A5C4C] transition-colors"
                  >
                    {enr.programTitle}
                  </Link>
                </TableCell>
                <TableCell className="py-3.5 px-3 text-slate-600">
                  {enr.advisorName || ACTIVE_COURSES_CARD_CONFIG.defaultAdvisorLabel}
                </TableCell>
                <TableCell className="py-3.5 px-4 text-right">
                  <Badge
                    variant="outline"
                    className={
                      enr.status === "approved" || enr.status === "completed"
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
