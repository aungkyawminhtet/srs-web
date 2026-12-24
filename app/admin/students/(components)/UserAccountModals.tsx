"use client";

import React from "react";
import { AlertTriangle, X } from "lucide-react";
import type {
  AccountRole,
  StudentListItem as StudentRecord,
} from "@/lib/api/types";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { FormSelect } from "@/components/shared/CustomSelect";
import { Badge } from "@/components/ui/badge";
import { getAccountRoleMeta } from "@/lib/permissions";
import {
  AVAILABLE_GRADES,
  ROLE_OPTIONS,
  STUDENT_DEFAULTS,
  USER_STATUS_OPTIONS,
  type CreateUserFormState,
} from "@/constants/admin/students";

interface CreateUserModalProps {
  open: boolean;
  createForm: CreateUserFormState;
  setCreateForm: React.Dispatch<React.SetStateAction<CreateUserFormState>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function CreateUserModal({
  open,
  createForm,
  setCreateForm,
  onClose,
  onSubmit,
}: CreateUserModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={onClose}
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
            New accounts are created with the default <strong>Student</strong>{" "}
            role. Administrators can change the role later using the table
            dropdown.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <ImageUploadField
            label="Profile Photo"
            value={createForm.avatar}
            onChange={(url) => setCreateForm({ ...createForm, avatar: url })}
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
                onChange={(val) => setCreateForm({ ...createForm, grade: val })}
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
              onClick={onClose}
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
  );
}

interface EditUserModalProps {
  open: boolean;
  editingUser: StudentRecord | null;
  setEditingUser: React.Dispatch<React.SetStateAction<StudentRecord | null>>;
  editPassword: string;
  setEditPassword: React.Dispatch<React.SetStateAction<string>>;
  isAdmin: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditUserModal({
  open,
  editingUser,
  setEditingUser,
  editPassword,
  setEditPassword,
  isAdmin,
  onClose,
  onSubmit,
}: EditUserModalProps) {
  if (!open || !editingUser) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={onClose}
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

        <form onSubmit={onSubmit} className="space-y-4">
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
                value={editingUser.status || STUDENT_DEFAULTS.defaultStatus}
                onChange={(val) =>
                  setEditingUser({
                    ...editingUser,
                    status: val as "active" | "suspended",
                  })
                }
                options={USER_STATUS_OPTIONS}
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
                  value={editingUser.grade || STUDENT_DEFAULTS.defaultGrade}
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
              onClick={onClose}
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
  );
}

interface ViewUserModalProps {
  open: boolean;
  viewingUser: StudentRecord | null;
  onClose: () => void;
}

export function ViewUserModal({
  open,
  viewingUser,
  onClose,
}: ViewUserModalProps) {
  if (!open || !viewingUser) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={onClose}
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
              {viewingUser.status || STUDENT_DEFAULTS.defaultStatus}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-600">
            <span className="font-semibold text-slate-500">Phone:</span>
            <span>{viewingUser.phone || "Not specified"}</span>
          </div>
          {(viewingUser.role || "student") === "student" && (
            <div className="flex justify-between items-center text-slate-600">
              <span className="font-semibold text-slate-500">Grade:</span>
              <span>
                {viewingUser.grade || STUDENT_DEFAULTS.defaultGrade}
              </span>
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
  );
}

interface DeleteUserModalProps {
  open: boolean;
  deletingUser: StudentRecord | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteUserModal({
  open,
  deletingUser,
  onCancel,
  onConfirm,
}: DeleteUserModalProps) {
  if (!open || !deletingUser) return null;

  return (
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
            Remove <strong>{deletingUser.name}</strong> ({deletingUser.email})
            permanently from the database?
          </p>
        </div>
        <div className="flex items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
