"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  FilterSelect,
  SearchInput,
  TableToolbar,
} from "@/components/shared/TableToolbar";
import {
  REPORT_OWNER_FILTER_OPTIONS,
  REPORT_PROGRAM_FILTER_OPTIONS,
  REPORT_TABLE_HEADERS,
  type SavedReportItem,
} from "@/constants/admin/reports";

interface SavedReportsTableProps {
  items: SavedReportItem[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  programFilter: string;
  onProgramFilterChange: (val: string) => void;
  ownerFilter: string;
  onOwnerFilterChange: (val: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function SavedReportsTable({
  items,
  searchQuery,
  onSearchChange,
  programFilter,
  onProgramFilterChange,
  ownerFilter,
  onOwnerFilterChange,
  hasActiveFilters,
  onResetFilters,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: SavedReportsTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#0B1E2B]">
          Saved reports &amp; exports
        </h2>
      </div>

      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search report or owner..."
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Program"
          value={programFilter}
          onChange={onProgramFilterChange}
          options={REPORT_PROGRAM_FILTER_OPTIONS}
        />
        <FilterSelect
          label="Owner"
          value={ownerFilter}
          onChange={onOwnerFilterChange}
          options={REPORT_OWNER_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {REPORT_TABLE_HEADERS.map((col) => (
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
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={REPORT_TABLE_HEADERS.length}
                  className="py-10 text-center text-slate-400"
                >
                  No saved reports match your filters.
                </TableCell>
              </TableRow>
            ) : (
              items.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50/70">
                  <TableCell className="py-3.5 px-4">
                    <div className="font-bold text-[#0B1E2B]">{r.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {r.sub}
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-700 font-medium">
                    {r.period}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-600">
                    {r.owner}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-600">
                    {r.lastGenerated}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-none text-[11px] font-semibold">
                      {r.state}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <span className="font-semibold text-[#0A5C4C] hover:underline cursor-pointer">
                      {r.action}
                    </span>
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
