"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Edit2, Eye, Trash2 } from "lucide-react";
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
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import type { ScheduleItem } from "@/lib/api/types";
import {
  DAYS_OPTIONS,
  LESSONS_TABLE_HEADERS,
  LESSON_DEFAULTS,
  LESSON_TEACHING_TYPE_FILTER_OPTIONS,
} from "@/constants/admin/lessons";

interface LessonsTableProps {
  lessons: ScheduleItem[];
  totalLessonsCount: number;
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  dayFilter: string;
  onDayFilterChange: (val: string) => void;
  typeFilter: string;
  onTypeFilterChange: (val: string) => void;
  getDayName: (dayIndex?: number, fallback?: string) => string;
  onEdit: (lesson: ScheduleItem) => void;
  onDelete: (lesson: ScheduleItem) => void;
}

export function LessonsTable({
  lessons,
  totalLessonsCount,
  isLoading,
  searchQuery,
  onSearchChange,
  dayFilter,
  onDayFilterChange,
  typeFilter,
  onTypeFilterChange,
  getDayName,
  onEdit,
  onDelete,
}: LessonsTableProps) {
  const pagination = usePagination(lessons, LESSON_DEFAULTS.pageSize);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || dayFilter !== "all" || typeFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search code, title, tutor, room..."
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onDayFilterChange("all");
          onTypeFilterChange("all");
        }}
      >
        <FilterSelect
          label="Day"
          value={dayFilter}
          onChange={onDayFilterChange}
          options={[
            { value: "all", label: "All Days" },
            ...DAYS_OPTIONS.map((d) => ({
              value: String(d.index),
              label: d.label,
            })),
          ]}
        />
        <FilterSelect
          label="Type"
          value={typeFilter}
          onChange={onTypeFilterChange}
          options={LESSON_TEACHING_TYPE_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {LESSONS_TABLE_HEADERS.map((header, idx) => (
                <TableHead
                  key={header}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    idx === LESSONS_TABLE_HEADERS.length - 1 ? "text-right" : ""
                  }`}
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <TableRow key={`lesson-skel-${idx}`}>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-48 mb-1.5" />
                    <Skeleton className="h-3 w-24" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Skeleton className="h-7 w-7 rounded-lg" />
                      <Skeleton className="h-7 w-7 rounded-lg" />
                      <Skeleton className="h-7 w-7 rounded-lg" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : lessons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                    <Calendar className="w-8 h-8 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">
                      {totalLessonsCount === 0
                        ? "No lessons scheduled yet"
                        : "No lessons match your filters"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {totalLessonsCount === 0
                        ? 'Click "Add Lesson" to create a scheduled class session.'
                        : "Try adjusting your search or filter selections."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((item) => (
                <TableRow
                  key={item._id}
                  className="hover:bg-slate-50/60 transition-colors"
                >
                  <TableCell className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 text-sm">
                      {item.courseTitle}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      {item.courseCode} · Sec {item.section}
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4 text-slate-700">
                    <div className="font-semibold">
                      {getDayName(item.dayIndex, item.dayLabel)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.startTime} – {item.endTime}
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 px-4 font-medium text-slate-700">
                    {item.tutorName || "—"}
                  </TableCell>

                  <TableCell className="py-3.5 px-4 text-slate-600">
                    {item.buildingRoom}
                  </TableCell>

                  <TableCell className="py-3.5 px-4">
                    <Badge
                      variant="outline"
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        item.teachingType === "LAB"
                          ? "bg-amber-100 text-amber-800 border-amber-200"
                          : "bg-emerald-100 text-emerald-800 border-emerald-200"
                      }`}
                    >
                      {item.teachingType}
                    </Badge>
                  </TableCell>

                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/lessons/${item._id}`}
                        className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                        title="Edit Lesson"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                        title="Delete Lesson"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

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
