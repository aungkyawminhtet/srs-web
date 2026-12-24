"use client";

import React from "react";
import { X } from "lucide-react";
import type { ReceiptPreviewState } from "./StudentPaymentsSection";

interface ReceiptPreviewModalProps {
  previewReceipt: ReceiptPreviewState | null;
  onClose: () => void;
}

export function ReceiptPreviewModal({
  previewReceipt,
  onClose,
}: ReceiptPreviewModalProps) {
  if (!previewReceipt) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full p-5 space-y-3 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-mono font-bold text-sky-700">
              {previewReceipt.invoice}
            </div>
            <div className="text-sm font-black text-slate-900">
              {previewReceipt.program}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 max-h-[70vh] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewReceipt.url}
            alt={previewReceipt.invoice}
            className="w-full h-auto max-h-[68vh] object-contain"
          />
        </div>
      </div>
    </div>
  );
}
