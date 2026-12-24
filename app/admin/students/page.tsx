"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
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
import { getAccountRoleMeta, isAdminWorkspaceRole } from "@/lib/permissions";
import {
  STUDENT_DEFAULTS,
  USER_CSV_HEADERS,
  createDefaultUserForm,
  type CreateUserFormState,
} from "@/constants/admin/students";
import { StudentsHeader } from "./(components)/StudentsHeader";
import { StaffRolesSection } from "./(components)/StaffRolesSection";
import { StudentManagementTab } from "./(components)/StudentManagementTab";
import { RoleDocsModal } from "./(components)/RoleDocsModal";
import {
  CreateUserModal,
  DeleteUserModal,
  EditUserModal,
  ViewUserModal,
} from "./(components)/UserAccountModals";

const extractApiErrorMessage = (err: unknown, fallback: string): string => {
  if (typeof err === "object" && err !== null) {
    const maybeResp = (err as { response?: { data?: { msg?: string } } })
      .response?.data?.msg;
    if (maybeResp) return maybeResp;
    const maybeMsg = (err as { message?: string }).message;
    if (maybeMsg) return maybeMsg;
  }
  return fallback;
};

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
      queueMicrotask(() => setActiveTab("students"));
    }
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const [isRoleDocsOpen, setIsRoleDocsOpen] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateUserFormState>(
    createDefaultUserForm,
  );

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StudentRecord | null>(null);
  const [editPassword, setEditPassword] = useState("");

  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewingUser] = useState<StudentRecord | null>(null);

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
        (u) =>
          u.role === "admin" &&
          (u.status || STUDENT_DEFAULTS.defaultStatus) === "active",
      ).length,
    [users],
  );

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
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Failed to update account role."));
    } finally {
      setUpdatingRoleId(null);
    }
  };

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
      setCreateForm(createDefaultUserForm());
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Failed to create account."));
    }
  };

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
          status: editingUser.status || STUDENT_DEFAULTS.defaultStatus,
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
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Failed to update account."));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;

    try {
      await deleteUserMutation.mutateAsync(deletingUser._id);
      showNotice(`Account ${deletingUser.name} removed.`);
      setIsDeleteOpen(false);
      setDeletingUser(null);
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Failed to delete account."));
    }
  };

  const handleExportCsv = () => {
    const rows = users.map((u, idx) => [
      idx + 1,
      u.studentId || "-",
      `"${u.name}"`,
      `"${u.email}"`,
      `"${getAccountRoleMeta(u.role).label}"`,
      `"${u.status || STUDENT_DEFAULTS.defaultStatus}"`,
      `"${u.phone || "-"}"`,
      `"${
        u.role === "student"
          ? u.grade || STUDENT_DEFAULTS.defaultGrade
          : "-"
      }"`,
      `"${u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [USER_CSV_HEADERS.join(","), ...rows.map((e) => e.join(","))].join("\n");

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
      const uStatus = u.status || STUDENT_DEFAULTS.defaultStatus;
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

  return (
    <div className="space-y-6 pb-12 font-sans">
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

      <StudentsHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        usersCount={users.length}
        canManageUsers={canManageUsers}
        onOpenRoleDocs={() => setIsRoleDocsOpen(true)}
        onExportCsv={handleExportCsv}
        onOpenCreate={() => setIsCreateOpen(true)}
      />

      {activeTab === "students" ? (
        <StudentManagementTab users={users} />
      ) : (
        <StaffRolesSection
          users={filtered}
          isLoading={isLoading}
          isAdmin={isAdmin}
          canManageUsers={canManageUsers}
          activeRole={activeRole}
          activeAdminCount={activeAdminCount}
          updatingRoleId={updatingRoleId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedRole={selectedRole}
          onRoleFilterChange={setSelectedRole}
          selectedGrade={selectedGrade}
          onGradeFilterChange={setSelectedGrade}
          selectedStatus={selectedStatus}
          onStatusFilterChange={setSelectedStatus}
          onQuickRoleChange={handleQuickRoleChange}
          onEditUser={(user) => {
            setEditPassword("");
            setEditingUser({
              ...user,
              status: user.status || STUDENT_DEFAULTS.defaultStatus,
            });
            setIsEditOpen(true);
          }}
          onDeleteUser={(user) => {
            setDeletingUser(user);
            setIsDeleteOpen(true);
          }}
        />
      )}

      <RoleDocsModal
        open={isRoleDocsOpen}
        onClose={() => setIsRoleDocsOpen(false)}
      />

      <CreateUserModal
        open={isCreateOpen}
        createForm={createForm}
        setCreateForm={setCreateForm}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateSubmit}
      />

      <EditUserModal
        open={isEditOpen}
        editingUser={editingUser}
        setEditingUser={setEditingUser}
        editPassword={editPassword}
        setEditPassword={setEditPassword}
        isAdmin={isAdmin}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
      />

      <ViewUserModal
        open={isViewOpen}
        viewingUser={viewingUser}
        onClose={() => setIsViewOpen(false)}
      />

      <DeleteUserModal
        open={isDeleteOpen}
        deletingUser={deletingUser}
        onCancel={() => {
          setIsDeleteOpen(false);
          setDeletingUser(null);
        }}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
