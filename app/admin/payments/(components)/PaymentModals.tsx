"use client";

import React from "react";
import { X } from "lucide-react";
import type { EnrollmentItem } from "@/lib/api/types";
import {
  getPaymentAmount,
  getPaymentInvoice,
  getPaymentReceipt,
  PAYMENT_LABELS,
} from "@/constants/admin/payments";

interface PaymentDetailModalProps {
  item: EnrollmentItem | null;
  onClose: () => void;
  onStatusUpdate: (
    item: EnrollmentItem,
    nextStatus: "approved" | "rejected"
  ) => void;
}

export function PaymentDetailModal({
  item,
  onClose,
  onStatusUpdate,
}: PaymentDetailModalProps) {
  if (!item) return null;
  const receipt = getPaymentReceipt(item);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[88vh] overflow-y-auto p-6 border border-slate-200 shadow-2xl space-y-4 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <span className="text-xs font-mono font-bold text-[#0A5C4C]">
            {getPaymentInvoice(item)}
          </span>
          <h2 className="text-lg font-black text-[#0B1E2B] font-display mt-0.5">
            {item.programTitle}
          </h2>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Student</span>
            <span className="font-bold text-slate-900">
              {item.studentName || "Student"}
            </span>
          </div>
          {item.studentEmail && (
            <div className="flex justify-between">
              <span className="text-slate-400">Email</span>
              <span className="text-slate-700">{item.studentEmail}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-400">Amount</span>
            <span className="font-bold text-[#0A5C4C]">
              {getPaymentAmount(item).toLocaleString()}{" "}
              {PAYMENT_LABELS.currencyUnit}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Method</span>
            <span className="font-semibold text-slate-800">
              {item.paymentMethod}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Status</span>
            <span className="font-bold capitalize text-slate-900">
              {item.status}
            </span>
          </div>
        </div>

        {receipt && (
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-600 block">
              Uploaded Payment Slip
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={receipt}
              alt="Payment receipt"
              className="w-full max-h-64 object-contain rounded-2xl border border-slate-200 bg-slate-50"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          {item.status !== "rejected" && (
            <button
              type="button"
              onClick={() => onStatusUpdate(item, "rejected")}
              className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold cursor-pointer"
            >
              Reject
            </button>
          )}
          {item.status !== "approved" && (
            <button
              type="button"
              onClick={() => onStatusUpdate(item, "approved")}
              className="px-4 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold cursor-pointer"
            >
              Approve Payment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface PaymentDeleteModalProps {
  item: EnrollmentItem | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function PaymentDeleteModal({
  item,
  onCancel,
  onConfirm,
}: PaymentDeleteModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4">
        <h3 className="text-base font-black text-[#0B1E2B] font-display">
          Delete Payment Record?
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Remove invoice <strong>{getPaymentInvoice(item)}</strong> (
          {item.programTitle})? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
