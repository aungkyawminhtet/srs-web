"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  X,
  Edit2,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Mail,
  Phone,
  Lock,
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
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  useStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
} from "@/hooks/api";
import type { StaffAccountItem } from "@/lib/api/types";
import {
  ADMIN_WORKSPACE_ROLES,
  STAFF_ROLE_DEFINITIONS,
  getStaffRoleMeta,
  type StaffRole,
} from "@/lib/permissions";

const ACCESS_MATRIX_ROWS = [
  {
    capability: "Students & families (Create, Edit, Delete)",
    admin: "Full manage",
    coordinator: "Full manage",
    finance: "View & lookup",
    content: "No access",
  },
  {
    capability: "Tutors, Lessons & Consultations",
    admin: "Full manage",
    coordinator: "Full manage",
    finance: "No access",
    content: "No access",
  },
  {
    capability: "Scheduling, Attendance & Communications",
    admin: "Full manage",
    coordinator: "Full manage",
    finance: "No access",
    content: "No access",
  },
  {
    capability: "Payments, Invoices & Receipt Approval",
    admin: "Full manage",
    coordinator: "No access",
    finance: "Approve / Reject / Delete",
    content: "No access",
  },
  {
    capability: "Financial & Operational Reports",
    admin: "Full access",
    coordinator: "No access",
    finance: "Full access",
    content: "No access",
  },
  {
    capability: "Programs & Subject Disciplines",
    admin: "Create / Publish / Delete",
    coordinator: "No access",
    finance: "No access",
    content: "Create / Publish / Delete",
  },
  {
    capability: "Learning Library & Website Content",
    admin: "Full publish",
    coordinator: "No access",
    finance: "No access",
    content: "Full publish",
  },
  {
    capability: "Team Accounts, Role Assignment & Audit Logs",
    admin: "Full authority",
    coordinator: "Restricted",
    finance: "Restricted",
    content: "Restricted",
  },
];

const ROLE_SELECT_OPTIONS = ADMIN_WORKSPACE_ROLES.map((r) => ({
  value: r,
  label: STAFF_ROLE_DEFINITIONS[r].label,
  description: STAFF_ROLE_DEFINITIONS[r].scopeSummary,
}));

export default function AdminTeamPage() {
  const { data: dbStaff, isLoading } = useStaffQuery();
  const createStaffMutation = useCreateStaffMutation();
  const updateStaffMutation = useUpdateStaffMutation();
  const deleteStaffMutation = useDeleteStaffMutation();

  const staff: StaffAccountItem[] = dbStaff ?? [];

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Create Account Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "staff2026!",
    role: "coordinator" as StaffRole,
    status: "active" as "active" | "suspended",
  });

  // Edit Account / Role Modal
  const [editingMember, setEditingMember] = useState<StaffAccountItem | null>(null);
  const [editPassword, setEditPassword] = useState("");

  // Delete Confirmation Modal
  const [deletingMember, setDeletingMember] = useState<StaffAccountItem | null>(null);

  const showNotice = (msg: string) => {
    setErrorNotice(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const showError = (msg: string) => {
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(null), 4500);
  };

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const currentStatus = s.status || "active";
      if (roleFilter !== "all" && s.role !== roleFilter) return false;
      if (statusFilter !== "all" && currentStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const roleLabel = getStaffRoleMeta(s.role).label.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.phone || "").toLowerCase().includes(q) ||
          roleLabel.includes(q)
        );
      }
      return true;
    });
  }, [staff, roleFilter, statusFilter, searchQuery]);

  const staffPagination = usePagination(filteredStaff, 50);
  const matrixPagination = usePagination(ACCESS_MATRIX_ROWS, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || roleFilter !== "all" || statusFilter !== "all";

  const activeAdminCount = staff.filter(
    (s) => s.role === "admin" && (s.status || "active") === "active"
  ).length;

  // --- CREATE STAFF ACCOUNT ---
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name.trim() || !createForm.email.trim()) return;

    try {
      const created = await createStaffMutation.mutateAsync({
        name: createForm.name.trim(),
        email: createForm.email.trim().toLowerCase(),
        phone: createForm.phone.trim(),
        password: createForm.password.trim() || "staff2026!",
        role: createForm.role,
        status: createForm.status,
      });

      const meta = getStaffRoleMeta(created.role);
      showNotice(`${created.name} added as ${meta.label}.`);
      setIsCreateOpen(false);
      setCreateForm({
        name: "",
        email: "",
        phone: "",
        password: "staff2026!",
        role: "coordinator",
        status: "active",
      });
    } catch (err: any) {
      showError(err?.response?.data?.msg || err?.message || "Failed to create staff account.");
    }
  };

  // --- UPDATE STAFF ROLE & ACCOUNT ---
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    try {
      const updated = await updateStaffMutation.mutateAsync({
        id: editingMember._id,
        payload: {
          name: editingMember.name.trim(),
          email: editingMember.email.trim().toLowerCase(),
          phone: editingMember.phone || "",
          role: editingMember.role,
          status: editingMember.status || "active",
          ...(editPassword.trim().length >= 6 ? { password: editPassword.trim() } : {}),
        },
      });

      const meta = getStaffRoleMeta(updated.role);
      showNotice(`Updated ${updated.name} (${meta.label}).`);
      setEditingMember(null);
      setEditPassword("");
    } catch (err: any) {
      showError(err?.response?.data?.msg || err?.message || "Failed to update staff role.");
    }
  };

  // --- DELETE STAFF ACCOUNT ---
  const handleDeleteConfirm = async () => {
    if (!deletingMember) return;

    try {
      await deleteStaffMutation.mutateAsync(deletingMember._id);
      showNotice(`Removed ${deletingMember.name} from staff accounts.`);
      setDeletingMember(null);
    } catch (err: any) {
      showError(err?.response?.data?.msg || err?.message || "Failed to remove staff account.");
    }
  };

  const selectedCreateRoleMeta = getStaffRoleMeta(createForm.role);
  const selectedEditRoleMeta = editingMember
    ? getStaffRoleMeta(editingMember.role)
    : STAFF_ROLE_DEFINITIONS.coordinator;

  const isSaving = createStaffMutation.isPending || updateStaffMutation.isPending;

  const renderAccessCell = (val: string) => {
    if (val === "No access" || val === "Restricted") {
      return <span className="text-slate-400 font-medium">{val}</span>;
    }
    if (val === "View & lookup") {
      return <span className="text-amber-700 font-semibold">{val}</span>;
    }
    return <span className="text-[#0A5C4C] font-bold">{val}</span>;
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Toast Notices */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-rose-200 border border-rose-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Clean Single-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Role management
        </h1>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Account</span>
        </button>
      </div>

      {/* 4 Role Hierarchy Cards (Administrator + 3 Sub-Admin Roles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ADMIN_WORKSPACE_ROLES.map((rKey) => {
          const def = STAFF_ROLE_DEFINITIONS[rKey];
          const count = staff.filter((s) => s.role === rKey).length;
          const activeCard = roleFilter === rKey;

          return (
            <button
              key={rKey}
              type="button"
              onClick={() => setRoleFilter(activeCard ? "all" : rKey)}
              className={`bg-white p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                activeCard
                  ? "border-[#0A5C4C] ring-2 ring-[#0A5C4C]/12 shadow-sm"
                  : "border-slate-200/80 shadow-2xs hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <Badge
                  variant="outline"
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${def.badgeClass}`}
                >
                  {def.label}
                </Badge>
                <span className="text-xl font-black text-[#0B1E2B] font-display">
                  {count}
                </span>
              </div>
              <div className="text-[11px] font-bold text-slate-700">{def.levelLabel}</div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {def.scopeSummary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Staff Accounts & Role Assignment Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1E2B]">Staff accounts &amp; assigned roles</h2>
          <span className="text-xs text-slate-400 font-medium">
            {staff.length} {staff.length === 1 ? "account" : "accounts"}
          </span>
        </div>

        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search name, email, phone, role..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setRoleFilter("all");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Role"
            value={roleFilter}
            onChange={setRoleFilter}
            options={[
              { value: "all", label: "All Roles" },
              ...ROLE_SELECT_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "suspended", label: "Suspended" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Account</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Role</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Management Access Scope</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Status</TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-9 h-9 rounded-full shrink-0" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-44" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-28 rounded-full" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-4 w-52" /></TableCell>
                    <TableCell className="py-3.5 px-4"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell className="py-3.5 px-4 text-right"><Skeleton className="h-7 w-20 ml-auto rounded-lg" /></TableCell>
                  </TableRow>
                ))
              ) : staffPagination.pageItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-slate-400">
                    <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div className="font-semibold text-slate-600">No staff accounts found</div>
                  </TableCell>
                </TableRow>
              ) : (
                staffPagination.pageItems.map((member) => {
                  const meta = getStaffRoleMeta(member.role);
                  const isActive = (member.status || "active") === "active";
                  const initials = member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  const isSoleAdmin = member.role === "admin" && activeAdminCount <= 1;

                  return (
                    <TableRow key={member._id} className="hover:bg-slate-50/70 transition-colors">
                      <TableCell className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#EAF5F2] text-[#0A5C4C] font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-[#0B1E2B] text-sm truncate">
                              {member.name}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {member.email}
                              {member.phone ? ` · ${member.phone}` : ""}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="py-3.5 px-4">
                        <Badge
                          variant="outline"
                          className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </Badge>
                      </TableCell>

                      <TableCell className="py-3.5 px-4">
                        <div className="text-slate-700 font-medium">{meta.scopeSummary}</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {meta.moduleBadges.slice(0, 4).map((m) => (
                            <span
                              key={m}
                              className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium"
                            >
                              {m}
                            </span>
                          ))}
                          {meta.moduleBadges.length > 4 && (
                            <span className="text-[10px] text-slate-400 font-semibold self-center">
                              +{meta.moduleBadges.length - 4}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="py-3.5 px-4">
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

                      <TableCell className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditPassword("");
                              setEditingMember({
                                ...member,
                                status: member.status || "active",
                              });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 text-[#0A5C4C] font-bold transition-colors cursor-pointer"
                            title="Change Role or Edit Account"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Manage Role</span>
                          </button>

                          {!isSoleAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeletingMember(member)}
                              className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                              title="Remove Staff Account"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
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
          page={staffPagination.page}
          pageSize={staffPagination.pageSize}
          total={staffPagination.total}
          totalPages={staffPagination.totalPages}
          onPageChange={staffPagination.setPage}
          onPageSizeChange={staffPagination.setPageSize}
        />
      </div>

      {/* Role Access Comparison Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1E2B]">
            Role management access comparison
          </h2>
          <span className="text-xs text-slate-400">4 distinct access tiers</span>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Workspace Capability</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Administrator</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Academic Coordinator</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Finance Manager</TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">Content Manager</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {matrixPagination.pageItems.map((row, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50/70">
                  <TableCell className="py-3.5 px-4 font-bold text-[#0B1E2B]">
                    {row.capability}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">{renderAccessCell(row.admin)}</TableCell>
                  <TableCell className="py-3.5 px-4">{renderAccessCell(row.coordinator)}</TableCell>
                  <TableCell className="py-3.5 px-4">{renderAccessCell(row.finance)}</TableCell>
                  <TableCell className="py-3.5 px-4">{renderAccessCell(row.content)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <TablePagination
          page={matrixPagination.page}
          pageSize={matrixPagination.pageSize}
          total={matrixPagination.total}
          totalPages={matrixPagination.totalPages}
          onPageChange={matrixPagination.setPage}
          onPageSizeChange={matrixPagination.setPageSize}
        />
      </div>

      {/* --- CREATE STAFF ACCOUNT MODAL --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                  Create Staff Account
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assign a management role with scoped workspace permissions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="e.g. Sofia Diaz"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Work Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={createForm.email}
                      onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                      placeholder="name@funandlearn.com"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      value={createForm.phone}
                      onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                      placeholder="+95 9 ..."
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Initial Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      minLength={6}
                      value={createForm.password}
                      onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Assign Account Role
                </label>
                <FormSelect
                  value={createForm.role}
                  onChange={(val) => setCreateForm({ ...createForm, role: val as StaffRole })}
                  options={ROLE_SELECT_OPTIONS}
                />
              </div>

              {/* Live Role Access Preview */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700">
                    {selectedCreateRoleMeta.levelLabel}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-bold ${selectedCreateRoleMeta.badgeClass}`}
                  >
                    {selectedCreateRoleMeta.label}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {selectedCreateRoleMeta.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {selectedCreateRoleMeta.moduleBadges.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create Account</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT ROLE & ACCOUNT MODAL --- */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                  Manage Role &amp; Access
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{editingMember.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingMember.name}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Work Email</label>
                  <input
                    type="email"
                    required
                    value={editingMember.email}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone</label>
                  <input
                    type="tel"
                    value={editingMember.phone || ""}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Account Status</label>
                  <FormSelect
                    value={editingMember.status || "active"}
                    onChange={(val) =>
                      setEditingMember({
                        ...editingMember,
                        status: val as "active" | "suspended",
                      })
                    }
                    options={[
                      { value: "active", label: "Active (Can sign in)" },
                      { value: "suspended", label: "Suspended (Sign-in blocked)" },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Assigned Role</label>
                <FormSelect
                  value={editingMember.role}
                  onChange={(val) =>
                    setEditingMember({ ...editingMember, role: val as StaffRole })
                  }
                  options={ROLE_SELECT_OPTIONS}
                />
              </div>

              {/* Live Role Access Preview */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700">
                    {selectedEditRoleMeta.levelLabel}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-bold ${selectedEditRoleMeta.badgeClass}`}
                  >
                    {selectedEditRoleMeta.label}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {selectedEditRoleMeta.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {selectedEditRoleMeta.moduleBadges.map((m) => (
                    <span
                      key={m}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Reset Password (Optional)
                </label>
                <input
                  type="text"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leave blank to keep existing password (min 6 chars)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Role &amp; Access</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE STAFF CONFIRMATION MODAL --- */}
      {deletingMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Remove Staff Account</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to permanently remove{" "}
              <strong className="text-slate-800">{deletingMember.name}</strong> (
              {getStaffRoleMeta(deletingMember.role).label})?
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeletingMember(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteStaffMutation.isPending}
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
              >
                {deleteStaffMutation.isPending ? "Removing..." : "Remove Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
