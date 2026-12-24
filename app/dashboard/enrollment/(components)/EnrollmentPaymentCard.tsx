"use client";

import React from "react";
import { Upload } from "lucide-react";
import { ENROLLMENT_PAGE_COPY } from "@/constants/dashboard/enrollment";

interface EnrollmentPaymentCardProps {
  tuitionAmount: number;
  currency: string;
  paymentName: string;
  onPaymentNameChange: (value: string) => void;
  paymentDate: string;
  onPaymentDateChange: (value: string) => void;
  receiptImage: string | null;
  receiptFileName: string;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isSubmitting: boolean;
}

export function EnrollmentPaymentCard({
  tuitionAmount,
  currency,
  paymentName,
  onPaymentNameChange,
  paymentDate,
  onPaymentDateChange,
  receiptImage,
  receiptFileName,
  onImageUpload,
  isSubmitting,
}: EnrollmentPaymentCardProps) {
  return (
    <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-600">
          {ENROLLMENT_PAGE_COPY.totalTuitionLabel}
        </span>
        <span className="text-base font-black text-[#0A5C4C] font-display">
          {tuitionAmount.toLocaleString()} {currency}
        </span>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          {ENROLLMENT_PAGE_COPY.payerNameLabel}{" "}
          <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          required
          value={paymentName}
          onChange={(e) => onPaymentNameChange(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          {ENROLLMENT_PAGE_COPY.paymentDateLabel}{" "}
          <span className="text-rose-500">*</span>
        </label>
        <input
          type="date"
          required
          value={paymentDate}
          onChange={(e) => onPaymentDateChange(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          {ENROLLMENT_PAGE_COPY.receiptLabel}{" "}
          <span className="text-rose-500">*</span>
        </label>
        <div className="border-2 border-dashed border-slate-200 hover:border-[#0A5C4C]/50 rounded-2xl p-4 text-center cursor-pointer relative bg-slate-50/40">
          <input
            type="file"
            accept="image/*"
            onChange={onImageUpload}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          />
          {receiptImage ? (
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#0A5C4C] block truncate">
                {receiptFileName || "Receipt selected"}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={receiptImage}
                alt="Receipt preview"
                className="max-h-32 mx-auto rounded-xl object-contain"
              />
            </div>
          ) : (
            <div className="py-2 space-y-1">
              <Upload className="w-5 h-5 text-slate-400 mx-auto" />
              <div className="text-xs font-semibold text-slate-600">
                {ENROLLMENT_PAGE_COPY.receiptUploadHint}
              </div>
            </div>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !receiptImage}
        className="w-full py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
      >
        {isSubmitting
          ? ENROLLMENT_PAGE_COPY.submittingLabel
          : ENROLLMENT_PAGE_COPY.submitLabel}
      </button>
    </div>
  );
}
