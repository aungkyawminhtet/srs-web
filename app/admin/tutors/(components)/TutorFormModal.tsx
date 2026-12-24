"use client";

import React from "react";
import {
  BookMarked,
  BookOpen,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { FormSelect, MultiFormSelect } from "@/components/shared/CustomSelect";
import type { ProgramItem, SubjectItem } from "@/lib/api/types";
import {
  TUTOR_STATUS_OPTIONS,
  type InstructorFormState,
} from "@/constants/admin/tutors";

interface TutorFormModalProps {
  open: boolean;
  formMode: "create" | "edit";
  formState: InstructorFormState;
  setFormState: React.Dispatch<React.SetStateAction<InstructorFormState>>;
  subjects: SubjectItem[];
  programs: ProgramItem[];
  formError: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function TutorFormModal({
  open,
  formMode,
  formState,
  setFormState,
  subjects,
  programs,
  formError,
  isSaving,
  onClose,
  onSubmit,
}: TutorFormModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative animate-in fade-in zoom-in-95 my-8 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
          <div>
            <h2 className="text-xl font-black text-[#0B1E2B] font-display">
              {formMode === "edit"
                ? "Edit Instructor & Connections"
                : "Create Instructor Account"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Provisions an Instructor login account and displays their mentor
              profile on connected Program &amp; Subject detail pages.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {formError}
          </div>
        )}

        <form
          onSubmit={onSubmit}
          autoComplete="off"
          className="space-y-5 text-xs"
        >
          <ImageUploadField
            label="Profile Photo"
            value={formState.avatar}
            onChange={(url) => setFormState({ ...formState, avatar: url })}
            folder="tutors"
            aspectRatio="circle"
            helperText="PNG, JPG or WEBP up to 10MB"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) =>
                  setFormState({ ...formState, name: e.target.value })
                }
                placeholder="Enter full name"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Login Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                autoComplete="off"
                value={formState.email}
                onChange={(e) =>
                  setFormState({ ...formState, email: e.target.value })
                }
                placeholder="Enter login email"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 flex items-center gap-1 mb-1">
                <KeyRound className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>
                  {formMode === "edit"
                    ? "Reset Password (optional)"
                    : "Account Password"}
                </span>
              </label>
              <input
                type="password"
                autoComplete="new-password"
                value={formState.password}
                onChange={(e) =>
                  setFormState({ ...formState, password: e.target.value })
                }
                placeholder={
                  formMode === "edit" ? "Enter new password" : "Enter password"
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Title / Role
              </label>
              <input
                type="text"
                value={formState.title}
                onChange={(e) =>
                  setFormState({ ...formState, title: e.target.value })
                }
                placeholder="Enter title / role"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={formState.phone}
                onChange={(e) =>
                  setFormState({ ...formState, phone: e.target.value })
                }
                placeholder="Enter phone number"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Exp (Years)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={formState.experienceYears}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      experienceYears: e.target.value
                        ? Number(e.target.value)
                        : "",
                    })
                  }
                  placeholder="Enter years"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Status
                </label>
                <FormSelect
                  value={formState.status}
                  onChange={(val) =>
                    setFormState({
                      ...formState,
                      status: val as "active" | "inactive",
                    })
                  }
                  options={TUTOR_STATUS_OPTIONS}
                />
              </div>
            </div>
          </div>

          {/* Connect Subjects & Programs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <BookMarked className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Connect Subjects</span>
              </label>
              <MultiFormSelect
                values={formState.subjectIds}
                onChange={(nextIds) =>
                  setFormState({ ...formState, subjectIds: nextIds })
                }
                noneLabel="None"
                options={subjects.map((subj) => ({
                  value: subj._id,
                  label: subj.name || subj.title || subj.code,
                  description: subj.code,
                }))}
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <BookOpen className="w-3.5 h-3.5 text-[#0A5C4C]" />
                <span>Connect Programs</span>
              </label>
              <MultiFormSelect
                values={formState.programIds}
                onChange={(nextProgIds) =>
                  setFormState({
                    ...formState,
                    programIds: nextProgIds,
                  })
                }
                noneLabel="None"
                options={programs.map((prog) => ({
                  value: prog._id,
                  label: prog.title,
                  description: `${prog.subject || "General"} · ${
                    prog.gradeLevel || prog.level || "All Levels"
                  }`,
                }))}
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Short Bio
            </label>
            <textarea
              rows={2}
              value={formState.bio}
              onChange={(e) =>
                setFormState({ ...formState, bio: e.target.value })
              }
              placeholder="Enter short bio"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0A5C4C]"
            />
          </div>

          {/* Typical Availability Editor */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700">
                Typical Availability (Weekly Schedule)
              </label>
              <button
                type="button"
                onClick={() =>
                  setFormState({
                    ...formState,
                    availability: [...formState.availability, ""],
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:text-sky-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slot</span>
              </button>
            </div>
            {formState.availability.length === 0 ? (
              <p className="text-[11px] text-slate-400">
                No custom slots added. Click &quot;Add Slot&quot; to set weekly
                availability shown on the tutor detail page.
              </p>
            ) : (
              <div className="space-y-2">
                {formState.availability.map((slot, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={slot}
                      onChange={(e) => {
                        const next = [...formState.availability];
                        next[idx] = e.target.value;
                        setFormState({ ...formState, availability: next });
                      }}
                      placeholder="Enter availability slot"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormState({
                          ...formState,
                          availability: formState.availability.filter(
                            (_, i) => i !== idx,
                          ),
                        })
                      }
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Remove slot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {formMode === "edit" ? "Save Changes" : "Create Instructor"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
