"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Plus,
  CheckCircle2,
  Download,
  X,
  Edit2,
  Trash2,
  Eye,
  Mail,
  AlertTriangle,
  FileText,
  Loader2,
  Users,
  GraduationCap,
} from "lucide-react";
import { StudentManagementTab } from "./_components/StudentManagementTab";
import type {
  AccountRole,
  StudentListItem as StudentRecord,
} from "@/lib/api/types";
import {
  useStudentsQuery,
  useCreateStudentMutation,
  useUpdateStudentMutation,
  useDeleteStudentMutation,
  useProfileQuery,
} from "@/hooks/api";
import { getAuthToken, getStoredAuth } from "@/lib/api/client";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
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
  MANAGEABLE_ACCOUNT_ROLES,
  getAccountRoleMeta,
  isAdminWorkspaceRole,
} from "@/lib/permissions";

const AVAILABLE_GRADES = [
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
  "Grade 3 - 5 (Elementary)",
  "Grade 6 - 8 (Middle School)",
  "Grade 9 - 10 (High School)",
  "Grade 11 - 12 (Advanced)",
  "College Pathway",
];

const ROLE_OPTIONS = MANAGEABLE_ACCOUNT_ROLES.map((r) => {
  const meta = getAccountRoleMeta(r);
  return {
    value: r,
    label: meta.label,
    description: meta.scopeSummary,
  };
});

const ACCESS_MATRIX_ROWS = [
  {
    capability: "User management (Non-tutor accounts)",
    student: "Own profile",
    admin: "Full + Role manage",
    coordinator: "Manage students",
    finance: "View & lookup",
    content: "No access",
  },
  {
    capability: "Tutors, Lessons & Consultations",
    student: "Enrolled lessons",
    admin: "Full manage",
    coordinator: "Full manage",
    finance: "No access",
    content: "No access",
  },
  {
    capability: "Scheduling, Attendance & Communications",
    student: "View own",
    admin: "Full manage",
    coordinator: "Full manage",
    finance: "No access",
    content: "No access",
  },
  {
    capability: "Payments, Invoices & Receipt Approval",
    student: "Submit & view own",
    admin: "Full manage",
    coordinator: "No access",
    finance: "Approve / Reject",
    content: "No access",
  },
  {
    capability: "Programs, Subjects & Learning Content",
    student: "Browse & learn",
    admin: "Full publish",
    coordinator: "No access",
    finance: "No access",
    content: "Full publish",
  },
];

export default function AdminUserManagementPage() {
  const { data: nextAuthSession } = useSession();
  const stored = typeof window !== "undefined" ? getStoredAuth() : null;
  const { data: profile } = useProfileQuery(
    typeof window !== "undefined" ? Boolean(getAuthToken()) : false,
  );

  const activeRole =
    [profile?.role, stored?.role, nextAuthSession?.user?.role].find((r) =>
      isAdminWorkspaceRole(r),
    ) || "admin";

  const isAdmin = activeRole === "admin" || activeRole === "owner";
  const canManageUsers = isAdmin || activeRole === "coordinator";

  const { data: serverUsers, isLoading } = useStudentsQuery({ scope: "users" });
  const createUserMutation = useCreateStudentMutation();
  const updateUserMutation = useUpdateStudentMutation();
  const deleteUserMutation = useDeleteStudentMutation();

  const users = useMemo(
    () => (serverUsers as unknown as StudentRecord[]) ?? [],
    [serverUsers],
  );

  const [activeTab, setActiveTab] = useState<"users" | "students">("users");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "students") {
      setActiveTab("students");
    }
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Role Information Docs Modal
  const [isRoleDocsOpen, setIsRoleDocsOpen] = useState(false);

  // Create Account Modal (default role is always student)
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    grade: "Grade 8",
    password: "",
    avatar: "",
  });

  // Edit Account Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StudentRecord | null>(null);
  const [editPassword, setEditPassword] = useState("");

  // View Account Modal
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<StudentRecord | null>(null);

  // Delete Account Dialog
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<StudentRecord | null>(null);

  const showNotice = (msg: string) => {
    setErrorNotice(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const showError = (msg: string) => {
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(null), 4500);
  };

  const activeAdminCount = useMemo(
    () =>
      users.filter(
        (u) => u.role === "admin" && (u.status || "active") === "active",
      ).length,
    [users],
  );

  // --- INLINE ROLE DROPDOWN CHANGE (ADMIN ONLY) ---
  const handleQuickRoleChange = async (
    user: StudentRecord,
    nextRole: string,
  ) => {
    if (!isAdmin || nextRole === user.role) return;
    setUpdatingRoleId(user._id);
    try {
      await updateUserMutation.mutateAsync({
        id: user._id,
        payload: { role: nextRole as AccountRole },
      });
      const meta = getAccountRoleMeta(nextRole);
      showNotice(`Updated ${user.name}'s role to ${meta.label}.`);
    } catch (err: any) {
      showError(
        err?.response?.data?.msg ||
          err?.message ||
          "Failed to update account role.",
      );
    } finally {
      setUpdatingRoleId(null);
    }
  };

  // --- CRUD: CREATE (Default role = student) ---
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name.trim() || !createForm.email.trim()) return;

    try {
      const created = await createUserMutation.mutateAsync({
        name: createForm.name.trim(),
        email: createForm.email.trim().toLowerCase(),
        phone: createForm.phone.trim(),
        grade: createForm.grade,
        password: createForm.password,
        avatar: createForm.avatar,
      });

      showNotice(
        `Account ${created.name} created with default Student role. Manage role anytime from the dropdown.`,
      );
      setIsCreateOpen(false);
      setCreateForm({
        name: "",
        email: "",
        phone: "",
        grade: "Grade 8",
        password: "",
        avatar: "",
      });
    } catch (err: any) {
      showError(
        err?.response?.data?.msg || err?.message || "Failed to create account.",
      );
    }
  };

  // --- CRUD: UPDATE ---
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      await updateUserMutation.mutateAsync({
        id: editingUser._id,
        payload: {
          name: editingUser.name.trim(),
          email: editingUser.email.trim().toLowerCase(),
          phone: editingUser.phone || "",
          grade: editingUser.grade,
          avatar: editingUser.avatar,
          status: editingUser.status || "active",
          ...(isAdmin ? { role: editingUser.role } : {}),
          ...(editPassword.trim().length >= 6
            ? { password: editPassword.trim() }
            : {}),
        },
      });
      showNotice(`Updated account details for ${editingUser.name}.`);
      setIsEditOpen(false);
      setEditingUser(null);
      setEditPassword("");
    } catch (err: any) {
      showError(
        err?.response?.data?.msg || err?.message || "Failed to update account.",
      );
    }
  };

  // --- CRUD: DELETE ---
  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;

    try {
      await deleteUserMutation.mutateAsync(deletingUser._id);
      showNotice(`Account ${deletingUser.name} removed.`);
      setIsDeleteOpen(false);
      setDeletingUser(null);
    } catch (err: any) {
      showError(
        err?.response?.data?.msg || err?.message || "Failed to delete account.",
      );
    }
  };

  // --- CSV EXPORT ---
  const handleExportCsv = () => {
    const headers = [
      "Index",
      "Account ID",
      "Full Name",
      "Email Address",
      "Role",
      "Status",
      "Phone",
      "Grade",
      "Registered Date",
    ];
    const rows = users.map((u, idx) => [
      idx + 1,
      u.studentId || "-",
      `"${u.name}"`,
      `"${u.email}"`,
      `"${getAccountRoleMeta(u.role).label}"`,
      `"${u.status || "active"}"`,
      `"${u.phone || "-"}"`,
      `"${u.role === "student" ? u.grade || "Grade 8" : "-"}"`,
      `"${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `registered_users_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotice(`Exported ${users.length} accounts to CSV.`);
  };

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const uRole = u.role || "student";
      const uStatus = u.status || "active";
      if (selectedRole !== "all" && uRole !== selectedRole) return false;
      if (selectedStatus !== "all" && uStatus !== selectedStatus) return false;
      if (selectedGrade !== "all" && u.grade !== selectedGrade) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const roleLabel = getAccountRoleMeta(uRole).label.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.studentId && u.studentId.toLowerCase().includes(q)) ||
        (u.phone && u.phone.toLowerCase().includes(q)) ||
        roleLabel.includes(q)
      );
    });
  }, [users, selectedRole, selectedStatus, selectedGrade, searchQuery]);

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedRole !== "all" ||
    selectedGrade !== "all" ||
    selectedStatus !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Toast Notices */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-rose-200 border border-rose-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Header with Docs Icon Trigger for Role Information (No Role Cards) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
            User management
          </h1>
          <button
            type="button"
            onClick={() => setIsRoleDocsOpen(true)}
            title="View Role Information & Permissions"
            aria-label="View Role Information & Permissions"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#EAF5F2] border border-slate-200 hover:border-[#0A5C4C]/40 text-slate-600 hover:text-[#0A5C4C] text-xs font-bold shadow-2xs transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#0A5C4C]" />
            <span className="hidden sm:inline">Role Info</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl shadow-2xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#0A5C4C]" />
            <span>Export CSV</span>
          </button>

          {canManageUsers && (
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483b] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add User</span>
            </button>
          )}
        </div>
      </div>

      {/* Section Switcher Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "users"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Users className="w-3.5 h-3.5 text-sky-600" />
          <span>User Accounts</span>
          <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-mono">
            {users.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("students")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "students"
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 text-sky-600" />
          <span>Student Management</span>
        </button>
      </div>

      {activeTab === "students" ? (
        <StudentManagementTab users={users} />
      ) : (
      /* Unified Registered Accounts Table (All non-tutor accounts) */
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search name, ID, email, phone, role..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setSelectedRole("all");
            setSelectedGrade("all");
            setSelectedStatus("all");
          }}
        >
          <FilterSelect
            label="Role"
            value={selectedRole}
            onChange={setSelectedRole}
            options={[
              { value: "all", label: "All Roles" },
              ...ROLE_OPTIONS.map((r) => ({ value: r.value, label: r.label })),
            ]}
          />
          <FilterSelect
            label="Grade"
            value={selectedGrade}
            onChange={setSelectedGrade}
            options={[
              { value: "all", label: "All Grades" },
              ...AVAILABLE_GRADES.map((g) => ({ value: g, label: g })),
            ]}
          />
          <FilterSelect
            label="Status"
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "suspended", label: "Suspended" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                <th className="py-3.5 px-4">Account</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">ID / Grade</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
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
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No registered accounts found matching your filters.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((user) => {
                  const uRole = user.role || "student";
                  const roleMeta = getAccountRoleMeta(uRole);
                  const isActive = (user.status || "active") === "active";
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
                      {/* Account Profile */}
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

                      {/* Role Dropdown Button (Admin) or Badge */}
                      <td className="py-3.5 px-4">
                        {isAdmin ? (
                          <div className="flex items-center gap-2 w-48">
                            <FormSelect
                              size="sm"
                              value={uRole}
                              disabled={
                                updatingRoleId === user._id || isSoleAdmin
                              }
                              onChange={(val) =>
                                handleQuickRoleChange(user, val)
                              }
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

                      {/* ID / Grade */}
                      <td className="py-3.5 px-4">
                        {uRole === "student" ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {user.studentId && (
                              <span className="font-mono font-bold text-[11px] text-emerald-800 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/60">
                                {user.studentId}
                              </span>
                            )}
                            <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                              {user.grade || "Grade 8"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500 font-medium">
                            {roleMeta.levelLabel}
                          </span>
                        )}
                      </td>

                      {/* Status */}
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

                      {/* Contact */}
                      <td className="py-3.5 px-4 text-slate-600 text-[11px]">
                        <div>{user.phone || "—"}</div>
                      </td>

                      {/* Actions */}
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
                              onClick={() => {
                                setEditPassword("");
                                setEditingUser({
                                  ...user,
                                  status: user.status || "active",
                                });
                                setIsEditOpen(true);
                              }}
                              className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                              title="Edit Account"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {canDeleteRow && (
                            <button
                              type="button"
                              onClick={() => {
                                setDeletingUser(user);
                                setIsDeleteOpen(true);
                              }}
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
      )}

      {/* --- ROLE INFORMATION DOCS MODAL (Opened via Docs Icon) --- */}
      {isRoleDocsOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsRoleDocsOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative my-8 max-h-[88vh] overflow-y-auto animate-in fade-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EAF5F2] text-[#0A5C4C] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#0B1E2B] font-display">
                    Role Information &amp; Access Guide
                  </h2>
                  <p className="text-xs text-slate-500">
                    All newly registered accounts default to{" "}
                    <strong>Student</strong>. Administrators can reassign roles
                    anytime using the Role dropdown.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRoleDocsOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              {MANAGEABLE_ACCOUNT_ROLES.map((rKey) => {
                const meta = getAccountRoleMeta(rKey);
                return (
                  <div
                    key={rKey}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </Badge>
                        <span className="text-[11px] font-bold text-slate-600">
                          {meta.levelLabel}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {meta.scopeSummary}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {meta.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {meta.moduleBadges.map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Compact Permissions Matrix */}
            <div className="border border-slate-200/80 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200/80 font-mono uppercase text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3 font-bold">Capability</th>
                      <th className="py-2.5 px-3 font-bold">Student</th>
                      <th className="py-2.5 px-3 font-bold">Admin</th>
                      <th className="py-2.5 px-3 font-bold">Coordinator</th>
                      <th className="py-2.5 px-3 font-bold">Finance</th>
                      <th className="py-2.5 px-3 font-bold">Content</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ACCESS_MATRIX_ROWS.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-bold text-slate-800">
                          {row.capability}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {row.student}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#0A5C4C]">
                          {row.admin}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {row.coordinator}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {row.finance}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {row.content}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CREATE USER MODAL (Defaults to Student Role) --- */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
                User Account Provisioning
              </span>
              <h2 className="text-xl font-black text-[#0B1E2B] font-display mt-0.5">
                Register New Account
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                New accounts are created with the default{" "}
                <strong>Student</strong> role. Administrators can change the
                role later using the table dropdown.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <ImageUploadField
                label="Profile Photo"
                value={createForm.avatar}
                onChange={(url) =>
                  setCreateForm({ ...createForm, avatar: url })
                }
                folder="students"
                aspectRatio="circle"
                helperText="Optional profile headshot."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, name: e.target.value })
                    }
                    placeholder="Name"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={createForm.email}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, email: e.target.value })
                    }
                    placeholder="Email"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Grade Level
                  </label>
                  <FormSelect
                    value={createForm.grade}
                    onChange={(val) =>
                      setCreateForm({ ...createForm, grade: val })
                    }
                    options={AVAILABLE_GRADES.map((g) => ({
                      value: g,
                      label: g,
                    }))}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={createForm.phone}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, phone: e.target.value })
                    }
                    placeholder="Phone"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Default Temporary Password
                </label>
                <input
                  type="text"
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, password: e.target.value })
                  }
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT USER MODAL --- */}
      {isEditOpen && editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C4C] font-mono">
                Update Account
              </span>
              <h2 className="text-xl font-black text-[#0B1E2B] font-display mt-0.5">
                Edit {editingUser.name}
              </h2>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <ImageUploadField
                label="Profile Photo"
                value={editingUser.avatar || ""}
                onChange={(url) =>
                  setEditingUser({ ...editingUser, avatar: url })
                }
                folder="students"
                aspectRatio="circle"
                helperText="Stored locally in /uploads/students."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingUser.name}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={editingUser.email}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {isAdmin && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Account Role
                    </label>
                    <FormSelect
                      value={editingUser.role || "student"}
                      onChange={(val) =>
                        setEditingUser({
                          ...editingUser,
                          role: val as AccountRole,
                        })
                      }
                      options={ROLE_OPTIONS}
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Account Status
                  </label>
                  <FormSelect
                    value={editingUser.status || "active"}
                    onChange={(val) =>
                      setEditingUser({
                        ...editingUser,
                        status: val as "active" | "suspended",
                      })
                    }
                    options={[
                      { value: "active", label: "Active" },
                      { value: "suspended", label: "Suspended" },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(editingUser.role || "student") === "student" && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Grade Level
                    </label>
                    <FormSelect
                      value={editingUser.grade || "Grade 8"}
                      onChange={(val) =>
                        setEditingUser({ ...editingUser, grade: val })
                      }
                      options={AVAILABLE_GRADES.map((g) => ({
                        value: g,
                        label: g,
                      }))}
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={editingUser.phone || ""}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Reset Password (Optional)
                </label>
                <input
                  type="text"
                  minLength={6}
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0A5C4C]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- VIEW USER MODAL --- */}
      {isViewOpen && viewingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsViewOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center pb-4 border-b border-slate-100">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xl flex items-center justify-center overflow-hidden border-2 border-emerald-300 shadow-xs mb-3">
                {viewingUser.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={viewingUser.avatar}
                    alt={viewingUser.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{viewingUser.name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {viewingUser.name}
              </h3>
              <p className="text-xs text-slate-500">{viewingUser.email}</p>
              <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-2">
                <Badge
                  variant="outline"
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    getAccountRoleMeta(viewingUser.role).badgeClass
                  }`}
                >
                  {getAccountRoleMeta(viewingUser.role).label}
                </Badge>
                {viewingUser.studentId && (
                  <span className="font-mono font-bold text-xs text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                    {viewingUser.studentId}
                  </span>
                )}
              </div>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="flex justify-between items-center text-slate-600">
                <span className="font-semibold text-slate-500">Status:</span>
                <span className="capitalize font-semibold">
                  {viewingUser.status || "active"}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span className="font-semibold text-slate-500">Phone:</span>
                <span>{viewingUser.phone || "Not specified"}</span>
              </div>
              {(viewingUser.role || "student") === "student" && (
                <div className="flex justify-between items-center text-slate-600">
                  <span className="font-semibold text-slate-500">Grade:</span>
                  <span>{viewingUser.grade || "Grade 8"}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-slate-600">
                <span className="font-semibold text-slate-500">
                  Registered Date:
                </span>
                <span>
                  {viewingUser.createdAt
                    ? new Date(viewingUser.createdAt).toLocaleDateString()
                    : "—"}
                </span>
              </div>
              {(viewingUser.role || "student") === "student" && (
                <div className="pt-2">
                  <span className="font-bold text-slate-700 block mb-2">
                    Enrolled Courses:
                  </span>
                  {viewingUser.enrolledCourses &&
                  viewingUser.enrolledCourses.length > 0 ? (
                    <div className="space-y-1.5">
                      {viewingUser.enrolledCourses.map((c, idx) => (
                        <div
                          key={c._id || idx}
                          className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 font-medium text-slate-700"
                        >
                          {c.title}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-400 italic">
                      No courses enrolled yet.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- DELETE USER CONFIRMATION MODAL --- */}
      {isDeleteOpen && deletingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                Delete Account?
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Remove <strong>{deletingUser.name}</strong> (
                {deletingUser.email}) permanently from the database?
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteOpen(false);
                  setDeletingUser(null);
                }}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
