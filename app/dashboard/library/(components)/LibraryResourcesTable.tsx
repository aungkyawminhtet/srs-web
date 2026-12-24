"use client";

import React from "react";
import Link from "next/link";
import {
  Download,
  Bookmark,
  BookmarkCheck,
  Library,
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
import type { LibraryItem } from "@/lib/api/types";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  LIBRARY_EMPTY_STATE,
  LIBRARY_FILE_TYPE_BADGES,
  LIBRARY_PAGE_HEADER,
  LIBRARY_TABLE_HEADERS,
  LIBRARY_TYPE_FILTERS,
} from "@/constants/dashboard/library";

export type ExtendedLibraryItem = LibraryItem & {
  type?: string;
  isSavedByUser?: boolean;
  course?: string;
};

interface LibraryResourcesTableProps {
  items: ExtendedLibraryItem[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  typeFilter: string;
  onTypeFilterChange: (val: string) => void;
  onToggleSave: (id: string) => void;
}

export function LibraryResourcesTable({
  items,
  isLoading,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onToggleSave,
}: LibraryResourcesTableProps) {
  const pagination = usePagination(items, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || typeFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={LIBRARY_PAGE_HEADER.searchPlaceholder}
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onTypeFilterChange("all");
        }}
      >
        <FilterSelect
          label="Type"
          value={typeFilter}
          onChange={onTypeFilterChange}
          options={LIBRARY_TYPE_FILTERS}
        />
      </TableToolbar>

      <Table className="text-xs">
        <TableHeader className="bg-slate-50/75">
          <TableRow>
            {LIBRARY_TABLE_HEADERS.map((col) => (
              <TableHead
                key={col.label}
                className={`py-3.5 ${
                  col.label === "Resource" || col.label === "Actions"
                    ? "px-4"
                    : "px-3"
                } font-bold text-slate-500 ${
                  col.align === "right" ? "text-right" : ""
                }`}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell className="py-4 px-4">
                  <Skeleton className="h-4 w-52" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-36" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-5 w-16 rounded-full" />
                </TableCell>
                <TableCell className="py-4 px-3">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="py-4 px-4 text-right">
                  <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                </TableCell>
              </TableRow>
            ))
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-12 text-center text-slate-400">
                <Library className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                <div>{LIBRARY_EMPTY_STATE.message}</div>
              </TableCell>
            </TableRow>
          ) : (
            pagination.pageItems.map((item) => {
              const fileType = item.fileType || item.type || "document";
              const isSaved = Boolean(item.isSaved || item.isSavedByUser);
              const course = item.courseTitle || item.course || "General";
              const badgeClass =
                LIBRARY_FILE_TYPE_BADGES[fileType] || "bg-slate-50";

              return (
                <TableRow key={item._id} className="hover:bg-slate-50/60">
                  <TableCell className="py-4 px-4">
                    <Link
                      href={`/dashboard/library/${item._id}`}
                      className="font-bold text-slate-900 hover:text-[#0A5C4C] transition-colors"
                    >
                      {item.title}
                    </Link>
                    {item.fileSize && (
                      <div className="text-[11px] text-slate-400">
                        {item.fileSize}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="py-4 px-3 text-slate-600">
                    {course}
                  </TableCell>
                  <TableCell className="py-4 px-3">
                    <Badge
                      variant="outline"
                      className={`uppercase font-mono text-[10px] ${badgeClass}`}
                    >
                      {fileType}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 px-3 text-slate-600">
                    {item.uploadedBy || "Advisor"}
                  </TableCell>
                  <TableCell className="py-4 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSave(item._id)}
                        className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-500 hover:text-amber-600 cursor-pointer"
                        title={isSaved ? "Saved" : "Save"}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-4 h-4 text-amber-600 fill-amber-600" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>

                      <Link
                        href={`/dashboard/library/${item._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>

                      {item.fileUrl && item.fileUrl !== "#" && (
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Open</span>
                        </a>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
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
