"use client";

import React from "react";
import type { ProgramItem } from "@/lib/api/types";
import { FormSelect } from "@/components/shared/CustomSelect";
import {
  ENROLLMENT_BANKING_OPTIONS,
  ENROLLMENT_DEFAULTS,
  ENROLLMENT_PAGE_COPY,
  LEVEL_OPTIONS,
  SECTION_OPTIONS,
} from "@/constants/dashboard/enrollment";

interface EnrollmentProgramCardProps {
  programList: ProgramItem[];
  selectedProgram?: ProgramItem;
  selectedProgramId: string;
  onSelectProgram: (id: string) => void;
  selectedLevel: string;
  onSelectLevel: (level: string) => void;
  selectedSection: string;
  onSelectSection: (section: string) => void;
  fbMessengerName: string;
  onFbMessengerNameChange: (value: string) => void;
  selectedBank: string;
  onSelectBank: (bankId: string) => void;
}

export function EnrollmentProgramCard({
  programList,
  selectedProgram,
  selectedProgramId,
  onSelectProgram,
  selectedLevel,
  onSelectLevel,
  selectedSection,
  onSelectSection,
  fbMessengerName,
  onFbMessengerNameChange,
  selectedBank,
  onSelectBank,
}: EnrollmentProgramCardProps) {
  return (
    <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
      <div>
        <label className="text-xs font-bold text-slate-700 block mb-2">
          {ENROLLMENT_PAGE_COPY.programLabel}
        </label>
        <FormSelect
          value={selectedProgramId}
          onChange={onSelectProgram}
          options={programList.map((prog) => {
            const fee = Number(prog.tuitionFee ?? prog.price ?? 0);
            const cur =
              prog.currency ||
              prog.priceCurrency ||
              ENROLLMENT_DEFAULTS.currency;
            return {
              value: prog._id,
              label: `${prog.title} — ${fee.toLocaleString()} ${cur}`,
            };
          })}
        />
        {selectedProgram && (
          <div className="mt-2 text-xs text-slate-500">
            Subject:{" "}
            <strong className="text-slate-700">
              {selectedProgram.subject || "General"}
            </strong>
            {selectedProgram.tutorName && (
              <>
                {" "}
                · Advisor:{" "}
                <strong className="text-slate-700">
                  {selectedProgram.tutorName}
                </strong>
              </>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            {ENROLLMENT_PAGE_COPY.levelLabel}
          </label>
          <FormSelect
            value={selectedLevel}
            onChange={onSelectLevel}
            options={LEVEL_OPTIONS}
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            {ENROLLMENT_PAGE_COPY.sectionLabel}
          </label>
          <FormSelect
            value={selectedSection}
            onChange={onSelectSection}
            options={SECTION_OPTIONS}
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          {ENROLLMENT_PAGE_COPY.messengerLabel}
        </label>
        <input
          type="text"
          value={fbMessengerName}
          onChange={(e) => onFbMessengerNameChange(e.target.value)}
          placeholder={ENROLLMENT_PAGE_COPY.messengerPlaceholder}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-sky-500"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-2">
          {ENROLLMENT_PAGE_COPY.paymentMethodLabel}
        </label>
        <div className="grid grid-cols-2 gap-3">
          {ENROLLMENT_BANKING_OPTIONS.map((bank) => {
            const active = selectedBank === bank.id;
            return (
              <button
                key={bank.id}
                type="button"
                onClick={() => onSelectBank(bank.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-[#EAF5F2]/70 border-[#0A5C4C]"
                    : "bg-slate-50/50 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="text-xs font-bold text-slate-900">
                  {bank.name}
                </div>
                <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                  {bank.accountNumber}
                </div>
                <div className="text-[10px] text-slate-400">
                  {bank.accountName}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
