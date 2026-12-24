"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FilterSelect, TableToolbar, SearchInput } from "@/components/shared/TableToolbar";
import type { StaffAccountItem } from "@/lib/api/types";
import { getStaffRoleMeta } from "@/lib/permissions";
import {
  OVERVIEW_LABELS,
  OVERVIEW_ROLE_FILTER_OPTIONS,
  OVERVIEW_STAFF_TABLE_HEADERS,
} from "@/constants/admin/overview";

interface StaffDirectorySectionProps {
  staffAccounts: StaffAccountItem[];
}

export function StaffDirectorySection({
  staffAccounts,
}: StaffDirectorySectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = useMemo(() => {
    return staffAccounts.filter((item) => {
      if (roleFilter !== "all" && item.role !== roleFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [staffAccounts, roleFilter, searchQuery]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0A5C4C]" />
          <h2 className="text-sm font-bold text-[#0B1E2B]">
            {OVERVIEW_LABELS.staffDirectoryTitle}
          </h2>
        </div>
        <Link
          href="/admin/students"
          className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
        >
          <span>Manage roles</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search staff name or email..."
          />
        }
        showReset={Boolean(searchQuery.trim()) || roleFilter !== "all"}
        onReset={() => {
          setSearchQuery("");
          setRoleFilter("all");
        }}
      >
        <FilterSelect
          label="Role"
          value={roleFilter}
          onChange={setRoleFilter}
          options={OVERVIEW_ROLE_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {OVERVIEW_STAFF_TABLE_HEADERS.map((header) => (
                <TableHead
                  key={header}
                  className="py-3 px-4 font-bold text-slate-500"
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 text-xs">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-slate-400"
                >
                  No staff accounts found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((staff) => {
                const roleMeta = getStaffRoleMeta(staff.role);
                const isActive = (staff.status || "active") === "active";
                return (
                  <TableRow key={staff._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-3 px-4 font-bold text-slate-900">
                      {staff.name}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${roleMeta.badgeClass}`}
                      >
                        {roleMeta.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-slate-600">
                      {staff.email}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {isActive ? "Active" : "Suspended"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
