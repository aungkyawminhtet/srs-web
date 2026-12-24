"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Eye, Trash2 } from "lucide-react";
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
import type { PlatformPostItem } from "@/lib/api/types";
import {
  FAMILY_RESOURCE_CATEGORIES,
  FAMILY_RESOURCE_STATUS_OPTIONS,
  FAMILY_RESOURCE_TABLE_HEADERS,
} from "@/constants/admin/family-resources";

interface FamilyResourcesTableProps {
  isLoading: boolean;
  items: PlatformPostItem[];
  filteredCount: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onTogglePublish: (item: PlatformPostItem) => void;
  onEdit: (item: PlatformPostItem) => void;
  onDelete: (item: PlatformPostItem) => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function FamilyResourcesTable({
  isLoading,
  items,
  filteredCount,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  hasActiveFilters,
  onResetFilters,
  onTogglePublish,
  onEdit,
  onDelete,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: FamilyResourcesTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search resource title or category..."
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Category"
          value={categoryFilter}
          onChange={onCategoryFilterChange}
          options={[
            { value: "all", label: "All Categories" },
            ...FAMILY_RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={FAMILY_RESOURCE_STATUS_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {FAMILY_RESOURCE_TABLE_HEADERS.map((col) => (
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
                    <Skeleton className="h-4 w-48" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredCount === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={FAMILY_RESOURCE_TABLE_HEADERS.length}
                  className="py-12 text-center text-slate-400"
                >
                  No family resources added yet. Click &ldquo;Add Resource&rdquo;
                  to publish articles or guides to the client site.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow
                  key={item._id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <TableCell className="py-3.5 px-4">
                    <Link
                      href={`/admin/family-resources/${item._id}`}
                      className="font-bold text-slate-900 hover:text-[#0A5C4C] hover:underline block"
                    >
                      {item.title}
                    </Link>
                    {item.summary && (
                      <div className="text-[11px] text-slate-500 truncate max-w-md">
                        {item.summary}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Badge
                      variant="outline"
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border-slate-200"
                    >
                      {item.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-600 font-medium">
                    {item.metricBadge || "—"}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => onTogglePublish(item)}
                      className="cursor-pointer"
                    >
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.isPublished
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </button>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/family-resources/${item._id}`}
                        className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                        title="View Resource Detail"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                        title="Delete"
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
