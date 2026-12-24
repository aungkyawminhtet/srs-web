"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Eye, Loader2, Mail, Trash2 } from "lucide-react";
import type { StudentListItem as StudentRecord } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import { FormSelect } from "@/components/shared/CustomSelect";
import { getAccountRoleMeta } from "@/lib/permissions";
import {
  AVAILABLE_GRADES,
  ROLE_OPTIONS,
  STUDENTS_PAGE_SIZE,
  STUDENT_DEFAULTS,
  USER_ACCOUNTS_TABLE_HEADERS,
  USER_STATUS_FILTER_OPTIONS,
} from "@/constants/admin/students";

interface StaffRolesSectionProps {
  users: StudentRecord[];
  isLoading: boolean;
  isAdmin: boolean;
  canManageUsers: boolean;
  activeRole: string;
  activeAdminCount: number;
  updatingRoleId: string | null;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedRole: string;
  onRoleFilterChange: (val: string) => void;
  selectedGrade: string;
  onGradeFilterChange: (val: string) => void;
  selectedStatus: string;
  onStatusFilterChange: (val: string) => void;
  onQuickRoleChange: (user: StudentRecord, nextRole: string) => void;
  onEditUser: (user: StudentRecord) => void;
  onDeleteUser: (user: StudentRecord) => void;
}

export function StaffRolesSection({
  users,
  isLoading,
  isAdmin,
  canManageUsers,
  activeRole,
  activeAdminCount,
  updatingRoleId,
  searchQuery,
  onSearchChange,
  selectedRole,
  onRoleFilterChange,
  selectedGrade,
  onGradeFilterChange,
  selectedStatus,
  onStatusFilterChange,
  onQuickRoleChange,
  onEditUser,
  onDeleteUser,
}: StaffRolesSectionProps) {
  const pagination = usePagination(users, STUDENTS_PAGE_SIZE);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedRole !== "all" ||
    selectedGrade !== "all" ||
    selectedStatus !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search name, ID, email, phone, role..."
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onRoleFilterChange("all");
          onGradeFilterChange("all");
          onStatusFilterChange("all");
        }}
      >
        <FilterSelect
          label="Role"
          value={selectedRole}
          onChange={onRoleFilterChange}
          options={[
            { value: "all", label: "All Roles" },
            ...ROLE_OPTIONS.map((r) => ({ value: r.value, label: r.label })),
          ]}
        />
        <FilterSelect
          label="Grade"
          value={selectedGrade}
          onChange={onGradeFilterChange}
          options={[
            { value: "all", label: "All Grades" },
            ...AVAILABLE_GRADES.map((g) => ({ value: g, label: g })),
          ]}
        />
        <FilterSelect
          label="Status"
          value={selectedStatus}
          onChange={onStatusFilterChange}
          options={USER_STATUS_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {USER_ACCOUNTS_TABLE_HEADERS.map((header, idx) => (
                <th
                  key={header}
                  className={`py-3.5 px-4 ${
                    idx === USER_ACCOUNTS_TABLE_HEADERS.length - 1
                      ? "text-right"
                      : ""
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={`skel-${i}`} className="animate-pulse">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-36" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-8 w-40 rounded-lg" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-5 w-24 rounded" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </td>
                  <td className="py-3.5 px-4">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  No registered accounts found matching your filters.
                </td>
              </tr>
            ) : (
              pagination.pageItems.map((user) => {
                const uRole = user.role || "student";
                const roleMeta = getAccountRoleMeta(uRole);
                const isActive =
                  (user.status || STUDENT_DEFAULTS.defaultStatus) === "active";
                const isSoleAdmin =
                  uRole === "admin" && activeAdminCount <= 1;
                const canEditRow =
                  isAdmin || (canManageUsers && uRole === "student");
                const canDeleteRow =
                  (isAdmin && !isSoleAdmin) ||
                  (activeRole === "coordinator" && uRole === "student");

                const initials = user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2);

                return (
                  <tr
                    key={user._id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden border border-emerald-200 shadow-2xs">
                          {user.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span>{initials}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 text-sm truncate">
                            {user.name}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{user.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {isAdmin ? (
                        <div className="flex items-center gap-2 w-48">
                          <FormSelect
                            size="sm"
                            value={uRole}
                            disabled={
                              updatingRoleId === user._id || isSoleAdmin
                            }
                            onChange={(val) => onQuickRoleChange(user, val)}
                            options={ROLE_OPTIONS}
                          />
                          {updatingRoleId === user._id && (
                            <Loader2 className="w-3.5 h-3.5 text-[#0A5C4C] animate-spin shrink-0" />
                          )}
                        </div>
                      ) : (
                        <Badge
                          variant="outline"
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${roleMeta.badgeClass}`}
                        >
                          {roleMeta.label}
                        </Badge>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {uRole === "student" ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {user.studentId && (
                            <span className="font-mono font-bold text-[11px] text-emerald-800 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/60">
                              {user.studentId}
                            </span>
                          )}
                          <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                            {user.grade || STUDENT_DEFAULTS.defaultGrade}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-medium">
                          {roleMeta.levelLabel}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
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
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 text-[11px]">
                      <div>{user.phone || "—"}</div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/students/${user._id}`}
                          className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                          title="View Account Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {canEditRow && (
                          <button
                            type="button"
                            onClick={() => onEditUser(user)}
                            className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                            title="Edit Account"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {canDeleteRow && (
                          <button
                            type="button"
                            onClick={() => onDeleteUser(user)}
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                            title="Delete Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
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
