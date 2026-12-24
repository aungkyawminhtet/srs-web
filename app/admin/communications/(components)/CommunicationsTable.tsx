"use client";

import React from "react";
import { Eye } from "lucide-react";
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
  COMMUNICATION_CHANNEL_FILTER_OPTIONS,
  COMMUNICATION_EMPTY_COPY,
  COMMUNICATION_STATUS_FILTER_OPTIONS,
  COMMUNICATION_TABLE_HEADERS,
  getCommunicationStatusBadgeClass,
  type DeliveryMessage,
} from "@/constants/admin/communications";

interface CommunicationsTableProps {
  items: DeliveryMessage[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  channelFilter: string;
  onChannelFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onViewMessage: (message: DeliveryMessage) => void;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function CommunicationsTable({
  items,
  searchQuery,
  onSearchChange,
  channelFilter,
  onChannelFilterChange,
  statusFilter,
  onStatusFilterChange,
  hasActiveFilters,
  onResetFilters,
  onViewMessage,
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: CommunicationsTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={COMMUNICATION_EMPTY_COPY.searchPlaceholder}
          />
        }
        showReset={hasActiveFilters}
        onReset={onResetFilters}
      >
        <FilterSelect
          label="Channel"
          value={channelFilter}
          onChange={onChannelFilterChange}
          options={COMMUNICATION_CHANNEL_FILTER_OPTIONS}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={COMMUNICATION_STATUS_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
            <TableRow>
              {COMMUNICATION_TABLE_HEADERS.map((header) => (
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
                  colSpan={COMMUNICATION_TABLE_HEADERS.length}
                  className="py-10 text-center text-slate-400"
                >
                  {COMMUNICATION_EMPTY_COPY.emptyTableText}
                </TableCell>
              </TableRow>
            ) : (
              items.map((m) => (
                <TableRow key={m.id} className="hover:bg-slate-50/70">
                  <TableCell className="py-3.5 px-4">
                    <div className="font-bold text-[#0B1E2B]">{m.subject}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {m.id}
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-700">
                    {m.recipient}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 font-medium text-slate-700">
                    {m.channel}
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-600">
                    {m.sentAt}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Badge
                      variant="secondary"
                      className={`border-none font-semibold text-[11px] ${getCommunicationStatusBadgeClass(
                        m.status
                      )}`}
                    >
                      {m.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onViewMessage(m)}
                      className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                      title="View Message"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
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
