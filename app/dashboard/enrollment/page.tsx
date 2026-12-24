"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, BookOpen } from "lucide-react";
import { getStoredAuth } from "@/lib/api/client";
import type { EnrollmentItem } from "@/lib/api/types";
import { useProgramsQuery, useCreateEnrollmentMutation } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DEFAULT_SELECTED_BANK,
  ENROLLMENT_DEFAULTS,
  ENROLLMENT_PAGE_COPY,
} from "@/constants/dashboard/enrollment";
import { EnrollmentProgramCard } from "./(components)/EnrollmentProgramCard";
import { EnrollmentPaymentCard } from "./(components)/EnrollmentPaymentCard";
import { EnrollmentSuccessCard } from "./(components)/EnrollmentSuccessCard";

type EnrollmentCreationResult = EnrollmentItem & {
  invoiceNumber?: string;
};

function EnrollmentContent() {
  const searchParams = useSearchParams();
  const programParam = searchParams ? searchParams.get("program") : null;

  const { data: programs, isLoading } = useProgramsQuery();
  const createEnrollmentMutation = useCreateEnrollmentMutation();

  const programList = programs ?? [];
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>(
    ENROLLMENT_DEFAULTS.level
  );
  const [selectedSection, setSelectedSection] = useState<string>(
    ENROLLMENT_DEFAULTS.section
  );
  const [fbMessengerName, setFbMessengerName] = useState("");
  const [paymentName, setPaymentName] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [selectedBank, setSelectedBank] = useState<string>(
    DEFAULT_SELECTED_BANK
  );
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

  const selectedProgram =
    programList.find((p) => p._id === selectedProgramId) || programList[0];
  const tuitionAmount = Number(
    selectedProgram?.tuitionFee ?? selectedProgram?.price ?? 0
  );
  const currency =
    selectedProgram?.currency ||
    selectedProgram?.priceCurrency ||
    ENROLLMENT_DEFAULTS.currency;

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
      setErrorMsg(ENROLLMENT_PAGE_COPY.missingProgramError);
      return;
    }
    if (!receiptImage) {
      setErrorMsg(ENROLLMENT_PAGE_COPY.missingReceiptError);
      return;
    }

    try {
      const res = (await createEnrollmentMutation.mutateAsync({
        programId: selectedProgram._id,
        programTitle: selectedProgram.title,
        className: selectedProgram.title,
        level: selectedLevel,
        section: selectedSection,
        fbMessengerName: fbMessengerName.trim() || undefined,
        amountPaid: tuitionAmount,
        paymentMethod: selectedBank as EnrollmentItem["paymentMethod"],
        paymentDate,
        paymentSlipUrl: receiptImage,
        notes: `Payer: ${paymentName} | ${selectedLevel} · ${selectedSection}`,
      })) as EnrollmentCreationResult;

      const inv =
        res?.invoiceNumber ||
        (res?._id
          ? `INV-${String(res._id).slice(-6).toUpperCase()}`
          : "INV-SUBMITTED");
      setSubmittedInvoice(inv);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit enrollment."
      );
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
        {ENROLLMENT_PAGE_COPY.title}
      </h1>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {submittedInvoice ? (
        <EnrollmentSuccessCard
          invoiceNumber={submittedInvoice}
          programTitle={selectedProgram?.title}
        />
      ) : isLoading ? (
        <Skeleton className="h-96 w-full rounded-3xl" />
      ) : programList.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200/80 text-center text-xs text-slate-500">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          {ENROLLMENT_PAGE_COPY.emptyProgramsText}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <EnrollmentProgramCard
            programList={programList}
            selectedProgram={selectedProgram}
            selectedProgramId={selectedProgramId}
            onSelectProgram={setSelectedProgramId}
            selectedLevel={selectedLevel}
            onSelectLevel={setSelectedLevel}
            selectedSection={selectedSection}
            onSelectSection={setSelectedSection}
            fbMessengerName={fbMessengerName}
            onFbMessengerNameChange={setFbMessengerName}
            selectedBank={selectedBank}
            onSelectBank={setSelectedBank}
          />

          <EnrollmentPaymentCard
            tuitionAmount={tuitionAmount}
            currency={currency}
            paymentName={paymentName}
            onPaymentNameChange={setPaymentName}
            paymentDate={paymentDate}
            onPaymentDateChange={setPaymentDate}
            receiptImage={receiptImage}
            receiptFileName={receiptFileName}
            onImageUpload={handleImageUpload}
            isSubmitting={createEnrollmentMutation.isPending}
          />
        </form>
      )}
    </div>
  );
}

export default function EnrollmentPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">
          {ENROLLMENT_PAGE_COPY.loadingText}
        </div>
      }
    >
      <EnrollmentContent />
    </Suspense>
  );
}
