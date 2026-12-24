"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Clock, Edit2, Eye, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  FilterSelect,
  SearchInput,
  TableToolbar,
} from "@/components/shared/TableToolbar";
import type { ProgramItem, ScheduleItem } from "@/lib/api/types";
import {
  SCHEDULE_DAYS,
  SCHEDULE_TABLE_HEADERS,
} from "@/constants/admin/scheduling";

interface SchedulesTableProps {
  isLoading: boolean;
  items: ScheduleItem[];
  programs: ProgramItem[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  dayFilter: string;
  onDayFilterChange: (val: string) => void;
  programFilter: string;
  onProgramFilterChange: (val: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onEdit: (item: ScheduleItem) => void;
  onDelete: (item: ScheduleItem) => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function SchedulesTable({
  isLoading,
  items,
  programs,
  searchQuery,
  onSearchChange,
  dayFilter,
  onDayFilterChange,
  programFilter,
  onProgramFilterChange,
  hasActiveFilters,
  onResetFilters,
  onEdit,
  onDelete,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: SchedulesTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search course, code, instructor, room..."
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Day"
          value={dayFilter}
          onChange={onDayFilterChange}
          options={[
            { value: "all", label: "All Days" },
            ...SCHEDULE_DAYS.map((d) => ({
              value: String(d.index),
              label: d.full,
            })),
          ]}
        />
        <FilterSelect
          label="Program"
          value={programFilter}
          onChange={onProgramFilterChange}
          options={[
            { value: "all", label: "All Programs" },
            ...programs.map((p) => ({
              value: p._id,
              label: p.title,
            })),
          ]}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {SCHEDULE_TABLE_HEADERS.map((col) => (
                <TableHead
                  key={col.key}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    col.align === "right" ? "text-right" : ""
                  }`}
                >
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-44" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-20 rounded-md" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-16 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={SCHEDULE_TABLE_HEADERS.length}
                  className="py-12 text-center text-slate-400"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Calendar className="w-7 h-7 text-slate-300" />
                    <span className="font-semibold text-slate-600">
                      No class schedules created yet
                    </span>
                    <span className="text-xs text-slate-400">
                      Click &quot;Add Class Schedule&quot; to assign weekly
                      sessions to a program.
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const dayObj = SCHEDULE_DAYS.find(
                  (d) => d.index === item.dayIndex
                );
                return (
                  <TableRow key={item._id} className="hover:bg-slate-50/70">
                    <TableCell className="py-3.5 px-4">
                      <Link
                        href={`/admin/scheduling/${item._id}`}
                        className="font-bold text-[#0B1E2B] hover:text-[#0A5C4C] hover:underline block"
                      >
                        {item.courseTitle}
                      </Link>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {item.courseCode}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {dayObj?.full || item.dayLabel || "Monday"}
                      </div>
                      <div className="text-[11px] text-slate-500 inline-flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>
                          {item.startTime} – {item.endTime}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 font-medium text-slate-700">
                      {item.tutorName || "Academic Mentor"}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[11px] font-semibold"
                      >
                        {item.teachingType} · {item.section}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600 font-medium">
                      {item.buildingRoom}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/scheduling/${item._id}`}
                          className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 cursor-pointer"
                          title="Edit Schedule"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                          title="Delete Schedule"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        page={page}
        pageSize={pageSize}
        total={total}
        totalPages={totalPages}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
