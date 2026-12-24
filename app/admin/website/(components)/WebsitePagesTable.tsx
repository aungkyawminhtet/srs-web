"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  getWebsiteStateBadgeClass,
  WEBSITE_STATE_FILTER_OPTIONS,
  WEBSITE_TABLE_HEADERS,
  type SitePageItem,
} from "@/constants/admin/website";

interface WebsitePagesTableProps {
  items: SitePageItem[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  stateFilter: string;
  onStateFilterChange: (value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function WebsitePagesTable({
  items,
  searchQuery,
  onSearchChange,
  stateFilter,
  onStateFilterChange,
  hasActiveFilters,
  onResetFilters,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: WebsitePagesTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search page title, route, editor..."
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="State"
          value={stateFilter}
          onChange={onStateFilterChange}
          options={WEBSITE_STATE_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {WEBSITE_TABLE_HEADERS.map((header) => (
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
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={WEBSITE_TABLE_HEADERS.length}
                  className="py-10 text-center text-slate-400"
                >
                  No website pages match your filters.
                </TableCell>
              </TableRow>
            ) : (
              items.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50/70">
                  <TableCell className="py-3.5 px-4 font-bold text-[#0B1E2B]">
                    {p.title}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 font-mono text-slate-600">
                    {p.route}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-700 font-medium">
                    {p.locale}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-600 font-mono">
                    {p.version}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Badge
                      variant="secondary"
                      className={`text-[11px] font-semibold border-none ${getWebsiteStateBadgeClass(
                        p.state
                      )}`}
                    >
                      {p.state}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-600">
                    {p.editedBy}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Link
                      href={p.route}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-semibold text-[#0A5C4C] hover:underline"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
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
