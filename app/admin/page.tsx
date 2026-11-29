"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Users,
  GraduationCap,
  BookOpen,
  BookMarked,
  ShieldCheck,
  Plus,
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
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  useStudentsQuery,
  useTutorsQuery,
  useProgramsQuery,
  useSubjectsQuery,
  useAllEnrollmentsQuery,
  useProfileQuery,
  useStaffQuery,
} from "@/hooks/api";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import {
  ADMIN_WORKSPACE_ROLES,
  STAFF_ROLE_DEFINITIONS,
  canAccessAdminPath,
  getStaffRoleMeta,
  isAdminWorkspaceRole,
} from "@/lib/permissions";

export default function AdminOverviewPage() {
  const { data: nextAuthSession } = useSession();
  const stored = typeof window !== "undefined" ? getStoredAuth() : null;
  const { data: profile } = useProfileQuery(
    typeof window !== "undefined" ? Boolean(getAuthToken()) : false
  );
  const activeRole =
    [profile?.role, stored?.role, nextAuthSession?.user?.role].find((r) =>
      isAdminWorkspaceRole(r)
    ) || "admin";
  const roleMeta = getStaffRoleMeta(activeRole);
  const canReadStudents = canAccessAdminPath(activeRole, "/admin/students");
  const canManageRoles = canAccessAdminPath(activeRole, "/admin/roles");

  const { data: students, isLoading: studentsLoading } = useStudentsQuery();
  const { data: tutors, isLoading: tutorsLoading } = useTutorsQuery({ all: "true" });
  const { data: programs, isLoading: programsLoading } = useProgramsQuery({ all: "true" });
  const { data: subjects, isLoading: subjectsLoading } = useSubjectsQuery();
  const { data: enrollments, isLoading: enrollmentsLoading } = useAllEnrollmentsQuery();
  const { data: staffAccounts } = useStaffQuery(canManageRoles);

  const kpis = [
    {
      label: "Students",
      value: students?.length ?? 0,
      loading: studentsLoading,
      href: "/admin/students",
      icon: Users,
    },
    {
      label: "Tutors",
      value: tutors?.length ?? 0,
      loading: tutorsLoading,
      href: "/admin/tutors",
      icon: GraduationCap,
    },
    {
      label: "Programs",
      value: programs?.length ?? 0,
      loading: programsLoading,
      href: "/admin/programs",
      icon: BookOpen,
    },
    {
      label: "Subjects",
      value: subjects?.length ?? 0,
      loading: subjectsLoading,
      href: "/admin/subjects",
      icon: BookMarked,
    },
  ];

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredEnrollments = useMemo(() => {
    return (enrollments ?? []).filter((enr) => {
      if (statusFilter !== "all" && enr.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (enr.studentName || "").toLowerCase().includes(q) ||
          enr.programTitle.toLowerCase().includes(q) ||
          (enr.paymentMethod || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enrollments, searchQuery, statusFilter]);

  const pagination = usePagination(filteredEnrollments, 50);
  const recentEnrollments = pagination.pageItems;
  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            Overview
          </h1>
          <Badge
            variant="outline"
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${roleMeta.badgeClass}`}
          >
            {roleMeta.label}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManageRoles && (
            <Link
              href="/admin/roles"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Role Management</span>
            </Link>
          )}
          {canAccessAdminPath(activeRole, "/admin/programs") && (
            <Link
              href="/admin/programs"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Program</span>
            </Link>
          )}
          {canAccessAdminPath(activeRole, "/admin/subjects") && (
            <Link
              href="/admin/subjects"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-[#0A5C4C]" />
              <span>Subject</span>
            </Link>
          )}
          {canAccessAdminPath(activeRole, "/admin/tutors") && (
            <Link
              href="/admin/tutors"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Tutor</span>
            </Link>
          )}
        </div>
      </div>

      {/* Live Database KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          const allowed = canAccessAdminPath(activeRole, item.href);
          const targetHref = allowed ? item.href : "/admin";
          return (
            <Link
              key={item.label}
              href={targetHref}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-[#0A5C4C]/40 hover:shadow-sm transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {item.label}
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              {item.loading && (item.label !== "Students" || canReadStudents) ? (
                <Skeleton className="h-8 w-16 mt-1" />
              ) : (
                <div className="flex items-end justify-between">
                  <span className="text-3xl font-black text-[#0B1E2B] font-display">
                    {item.value}
                  </span>
                  {allowed && (
                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#0A5C4C] transition-colors" />
                  )}
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {/* Account & Role Management Quick Overview (Administrator Only) */}
      {canManageRoles && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0B1E2B]">
                  Account &amp; Role Management
                </h2>
                <p className="text-[11px] text-slate-500">
                  Manage Administrator, Academic Coordinator, Finance Manager, and Content Manager access levels
                </p>
              </div>
            </div>

            <Link
              href="/admin/roles"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold shadow-xs transition-all"
            >
              <span>Manage Roles &amp; Staff</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ADMIN_WORKSPACE_ROLES.map((rKey) => {
              const def = STAFF_ROLE_DEFINITIONS[rKey];
              const count = (staffAccounts ?? []).filter((s) => s.role === rKey).length;
              return (
                <Link
                  key={rKey}
                  href="/admin/roles"
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-[#0A5C4C]/40 transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Badge
                      variant="outline"
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${def.badgeClass}`}
                    >
                      {def.label}
                    </Badge>
                    <span className="text-base font-black text-[#0B1E2B] font-display">
                      {count}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {def.scopeSummary}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Enrollments Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1E2B]">Recent Enrollments</h2>
          {canAccessAdminPath(activeRole, "/admin/payments") && (
            <Link
              href="/admin/payments"
              className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search student or program..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "approved", label: "Approved" },
              { value: "pending", label: "Pending" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <TableHead className="py-3 px-4 font-bold text-slate-500">Student</TableHead>
                <TableHead className="py-3 px-4 font-bold text-slate-500">Program</TableHead>
                <TableHead className="py-3 px-4 font-bold text-slate-500">Method</TableHead>
                <TableHead className="py-3 px-4 font-bold text-slate-500">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 text-xs">
              {enrollmentsLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3 px-4"><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell className="py-3 px-4"><Skeleton className="h-4 w-44" /></TableCell>
                    <TableCell className="py-3 px-4"><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell className="py-3 px-4"><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : recentEnrollments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-slate-400">
                    No student enrollments recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                recentEnrollments.map((enr) => (
                  <TableRow key={enr._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-3 px-4 font-bold text-slate-900">
                      {enr.studentName || "Student"}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-slate-700">
                      {enr.programTitle}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-slate-600">
                      {enr.paymentMethod}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          enr.status === "approved"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : enr.status === "rejected"
                            ? "bg-rose-100 text-rose-800 border-rose-200"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                        }`}
                      >
                        {enr.status}
                      </Badge>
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
    </div>
  );
}
