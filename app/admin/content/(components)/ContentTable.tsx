"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Eye, Pencil, Trash2 } from "lucide-react";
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
import type { LibraryItem } from "@/lib/api/types";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  CONTENT_FILE_TYPE_FILTER_OPTIONS,
  CONTENT_TABLE_HEADERS,
  getContentFileTypeBadgeClass,
} from "@/constants/admin/content";

interface ContentTableProps {
  isLoading: boolean;
  items: LibraryItem[];
  courseOptions: Array<{ value: string; label: string }>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeFilterChange: (value: string) => void;
  courseFilter: string;
  onCourseFilterChange: (value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onEdit: (item: LibraryItem) => void;
  onDelete: (item: LibraryItem) => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ContentTable({
  isLoading,
  items,
  courseOptions,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  courseFilter,
  onCourseFilterChange,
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
}: ContentTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search resource title or program..."
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Type"
          value={typeFilter}
          onChange={onTypeFilterChange}
          options={CONTENT_FILE_TYPE_FILTER_OPTIONS}
        />
        <FilterSelect
          label="Program"
          value={courseFilter}
          onChange={onCourseFilterChange}
          options={courseOptions}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {CONTENT_TABLE_HEADERS.map((header) => (
                <TableHead
                  key={header.key}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    header.align === "right" ? "text-right" : ""
                  }`}
                >
                  {header.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-44 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={CONTENT_TABLE_HEADERS.length}
                  className="py-12 text-center text-slate-400"
                >
                  <div className="flex flex-col items-center gap-2">
                    <BookOpen className="w-7 h-7 text-slate-300" />
                    <span>No resources match your filters.</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item._id} className="hover:bg-slate-50/70">
                  <TableCell className="py-3.5 px-4">
                    <Link
                      href={`/admin/content/${item._id}`}
                      className="font-bold text-[#0B1E2B] hover:text-[#0A5C4C] hover:underline block"
                    >
                      {item.title}
                    </Link>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      LIB-{item._id.slice(-6).toUpperCase()}
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-700 font-medium">
                    {item.courseTitle || "General"}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Badge
                      variant="outline"
                      className={`font-bold text-[10px] px-2.5 py-0.5 rounded-full ${getContentFileTypeBadgeClass(
                        item.fileType
                      )}`}
                    >
                      {item.fileType}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-500 font-mono">
                    {item.fileSize || "—"}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-500">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "—"}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/content/${item._id}`}
                        className="p-1.5 hover:bg-[#EAF5F2] rounded-lg text-slate-600 hover:text-[#0A5C4C] transition-colors"
                        title="View Detail"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                        title="Edit Resource"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                        title="Delete Resource"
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
