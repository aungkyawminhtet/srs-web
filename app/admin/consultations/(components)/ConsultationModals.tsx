"use client";

import React from "react";
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Mail,
  Phone,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FormSelect } from "@/components/shared/CustomSelect";
import type { ConsultationItem } from "@/lib/api/types";
import {
  CONSULTATION_GRADE_OPTIONS,
  type ConsultationFormState,
} from "@/constants/admin/consultations";

interface ConsultationDetailModalProps {
  item: ConsultationItem | null;
  isUpdating: boolean;
  onClose: () => void;
  onToggleStatus: (item: ConsultationItem) => void;
}

export function ConsultationDetailModal({
  item,
  isUpdating,
  onClose,
  onToggleStatus,
}: ConsultationDetailModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-5 my-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 pr-8">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-slate-400">
              {item.requestCode}
            </span>
            <Badge
              variant="outline"
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                item.status === "complete"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : "bg-amber-100 text-amber-800 border-amber-200"
              }`}
            >
              {item.status}
            </Badge>
          </div>
          <h3 className="text-xl font-black text-[#0B1E2B] font-display">
            {item.fullName}
          </h3>
          <p className="text-[11px] text-slate-400">
            Submitted{" "}
            {new Date(item.createdAt).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Phone className="w-3 h-3 text-[#0A5C4C]" />
              <span>Phone Number</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {item.phone}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Mail className="w-3 h-3 text-[#0A5C4C]" />
              <span>Email Address</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900 break-all">
              {item.email}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-[#0A5C4C]" />
              <span>Program of Interest</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {item.programTitle}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <GraduationCap className="w-3 h-3 text-[#0A5C4C]" />
              <span>Child&apos;s Grade</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {item.grade}
            </div>
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#0A5C4C]" />
              <span>Preferred Consultation Schedule</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 font-bold text-slate-900">
              {item.preferredDate} · {item.preferredTime}
              {item.timezone ? ` (${item.timezone})` : ""}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Message / Learning Goals
          </div>
          <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed whitespace-pre-wrap">
            {item.notes || "No additional notes provided."}
          </p>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onToggleStatus(item)}
            className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 ${
              item.status === "complete"
                ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                : "bg-[#0A5C4C] hover:bg-[#08483B] text-white"
            }`}
          >
            {item.status === "complete" ? (
              <>
                <Clock className="w-3.5 h-3.5" />
                <span>Mark Pending</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Complete</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConsultationAddModalProps {
  isOpen: boolean;
  form: ConsultationFormState;
  onChange: (next: ConsultationFormState) => void;
  programOptions: Array<{ value: string; label: string }>;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ConsultationAddModal({
  isOpen,
  form,
  onChange,
  programOptions,
  isSubmitting,
  onClose,
  onSubmit,
}: ConsultationAddModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl relative my-8">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-black text-[#0B1E2B] font-display">
            Add Consultation Request
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => onChange({ ...form, fullName: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => onChange({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => onChange({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Program
              </label>
              <FormSelect
                value={form.programTitle || programOptions[0]?.value || ""}
                onChange={(val) => onChange({ ...form, programTitle: val })}
                options={programOptions}
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Grade
              </label>
              <FormSelect
                value={form.grade}
                onChange={(val) => onChange({ ...form, grade: val })}
                options={CONSULTATION_GRADE_OPTIONS.map((g) => ({
                  value: g,
                  label: g,
                }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Preferred Date
              </label>
              <input
                type="date"
                value={form.preferredDate}
                onChange={(e) =>
                  onChange({ ...form, preferredDate: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Preferred Time
              </label>
              <input
                type="text"
                value={form.preferredTime}
                onChange={(e) =>
                  onChange({ ...form, preferredTime: e.target.value })
                }
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Notes
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => onChange({ ...form, notes: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              )}
              <span>Save</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConsultationDeleteModalProps {
  item: ConsultationItem | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConsultationDeleteModal({
  item,
  isDeleting,
  onCancel,
  onConfirm,
}: ConsultationDeleteModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl text-center">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">
          Delete Consultation Request
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Remove request{" "}
          <strong className="text-slate-800">{item.requestCode}</strong> from{" "}
          {item.fullName}?
        </p>
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
