"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { getStoredAuth } from "@/lib/api/client";
import { useProgramsQuery, useCreateEnrollmentMutation } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { FormSelect } from "@/components/shared/CustomSelect";

const BANKING_OPTIONS = [
  {
    id: "KBZ Pay",
    name: "KBZ Pay",
    accountNumber: "09953324555",
    accountName: "Kyaw Soe Lwin",
  },
  {
    id: "KBZ Mobile Banking",
    name: "KBZ Mobile Banking",
    accountNumber: "99930799912632801",
    accountName: "U Kyaw Soe Lwin",
  },
  {
    id: "AYA Pay",
    name: "AYA Pay",
    accountNumber: "09953324555",
    accountName: "Kyaw Soe Lwin",
  },
  {
    id: "AYA Mobile Banking",
    name: "AYA Mobile Banking",
    accountNumber: "40027916021",
    accountName: "Kyaw Soe Lwin",
  },
];

const LEVEL_OPTIONS = [
  { value: "Level 1", label: "Level 1" },
  { value: "Level 2", label: "Level 2" },
  { value: "Level 3", label: "Level 3" },
  { value: "Level 1+2", label: "Level 1+2" },
];

const SECTION_OPTIONS = [
  { value: "Section 1", label: "Section 1" },
  { value: "Section 2", label: "Section 2" },
  { value: "Section 3", label: "Section 3" },
  { value: "One-on-One", label: "One-on-One" },
];

function EnrollmentContent() {
  const searchParams = useSearchParams();
  const programParam = searchParams ? searchParams.get("program") : null;

  const { data: programs, isLoading } = useProgramsQuery();
  const createEnrollmentMutation = useCreateEnrollmentMutation();

  const programList = programs ?? [];
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("Level 1");
  const [selectedSection, setSelectedSection] = useState("Section 1");
  const [fbMessengerName, setFbMessengerName] = useState("");
  const [paymentName, setPaymentName] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedBank, setSelectedBank] = useState("KBZ Pay");
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [receiptFileName, setReceiptFileName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedInvoice, setSubmittedInvoice] = useState<string | null>(null);

  useEffect(() => {
    const auth = getStoredAuth();
    if (auth?.name) setPaymentName(auth.name);
  }, []);

  useEffect(() => {
    if (programList.length === 0) return;
    if (programParam) {
      const match = programList.find(
        (p) =>
          p._id === programParam ||
          (p.slug && p.slug.toLowerCase() === programParam.toLowerCase()) ||
          p.title.toLowerCase().includes(programParam.toLowerCase())
      );
      if (match) {
        setSelectedProgramId(match._id);
        return;
      }
    }
    if (!selectedProgramId) {
      setSelectedProgramId(programList[0]._id);
    }
  }, [programList, programParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedProgram = programList.find((p) => p._id === selectedProgramId) || programList[0];
  const tuitionAmount = Number(selectedProgram?.tuitionFee ?? selectedProgram?.price ?? 0);
  const currency = selectedProgram?.currency || selectedProgram?.priceCurrency || "MMK";

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProgram) {
      setErrorMsg("Please select an available program.");
      return;
    }
    if (!receiptImage) {
      setErrorMsg("Please upload your payment receipt screenshot.");
      return;
    }

    try {
      const res = await createEnrollmentMutation.mutateAsync({
        programId: selectedProgram._id,
        programTitle: selectedProgram.title,
        className: selectedProgram.title,
        level: selectedLevel,
        section: selectedSection,
        fbMessengerName: fbMessengerName.trim() || undefined,
        amountPaid: tuitionAmount,
        paymentMethod: selectedBank as any,
        paymentDate,
        paymentSlipUrl: receiptImage,
        notes: `Payer: ${paymentName} | ${selectedLevel} · ${selectedSection}`,
      });

      const inv =
        (res as any)?.invoiceNumber ||
        ((res as any)?._id ? `INV-${String((res as any)._id).slice(-6).toUpperCase()}` : "INV-SUBMITTED");
      setSubmittedInvoice(inv);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to submit enrollment.");
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        Enrollment
      </h1>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {submittedInvoice ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-2xs text-center max-w-xl mx-auto space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#0A5C4C] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-[#0B1E2B] font-display">
            Enrollment Submitted
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Invoice <strong className="font-mono text-[#0A5C4C]">{submittedInvoice}</strong> for{" "}
            <strong className="text-slate-900">{selectedProgram?.title}</strong> has been saved and is awaiting admin verification.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/billing"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0A5C4C] text-white text-xs font-bold"
            >
              <span>View Billing</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/dashboard/my-learning"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              My Learning
            </Link>
          </div>
        </div>
      ) : isLoading ? (
        <Skeleton className="h-96 w-full rounded-3xl" />
      ) : programList.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200/80 text-center text-xs text-slate-500">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          No active programs are available for enrollment yet.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Select Live Program & Wallet */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">
                Select Class / Program
              </label>
              <FormSelect
                value={selectedProgramId}
                onChange={setSelectedProgramId}
                options={programList.map((prog) => {
                  const fee = Number(prog.tuitionFee ?? prog.price ?? 0);
                  const cur = prog.currency || prog.priceCurrency || "MMK";
                  return {
                    value: prog._id,
                    label: `${prog.title} — ${fee.toLocaleString()} ${cur}`,
                  };
                })}
              />
              {selectedProgram && (
                <div className="mt-2 text-xs text-slate-500">
                  Subject: <strong className="text-slate-700">{selectedProgram.subject || "General"}</strong>
                  {selectedProgram.tutorName && (
                    <>
                      {" "}· Advisor: <strong className="text-slate-700">{selectedProgram.tutorName}</strong>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Level
                </label>
                <FormSelect
                  value={selectedLevel}
                  onChange={setSelectedLevel}
                  options={LEVEL_OPTIONS}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Section
                </label>
                <FormSelect
                  value={selectedSection}
                  onChange={setSelectedSection}
                  options={SECTION_OPTIONS}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                FB Messenger Name (Student / Parent)
              </label>
              <input
                type="text"
                value={fbMessengerName}
                onChange={(e) => setFbMessengerName(e.target.value)}
                placeholder="Enter Facebook Messenger name"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                {BANKING_OPTIONS.map((bank) => {
                  const active = selectedBank === bank.id;
                  return (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => setSelectedBank(bank.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-[#EAF5F2]/70 border-[#0A5C4C]"
                          : "bg-slate-50/50 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{bank.name}</div>
                      <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                        {bank.accountNumber}
                      </div>
                      <div className="text-[10px] text-slate-400">{bank.accountName}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Payer Details & Receipt Upload */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Total Tuition</span>
              <span className="text-base font-black text-[#0A5C4C] font-display">
                {tuitionAmount.toLocaleString()} {currency}
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Payer Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={paymentName}
                onChange={(e) => setPaymentName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Payment Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0A5C4C]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Payment Receipt Screenshot <span className="text-rose-500">*</span>
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-[#0A5C4C]/50 rounded-2xl p-4 text-center cursor-pointer relative bg-slate-50/40">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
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
                      Upload receipt image
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={createEnrollmentMutation.isPending || !receiptImage}
              className="w-full py-2.5 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              {createEnrollmentMutation.isPending ? "Submitting..." : "Submit Enrollment"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function EnrollmentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading enrollment...</div>}>
      <EnrollmentContent />
    </Suspense>
  );
}
