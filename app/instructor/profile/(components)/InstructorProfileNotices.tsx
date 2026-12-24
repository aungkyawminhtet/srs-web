import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface InstructorProfileNoticesProps {
  successMsg: string | null;
  errorMsg: string | null;
}

export function InstructorProfileNotices({
  successMsg,
  errorMsg,
}: InstructorProfileNoticesProps) {
  return (
    <>
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </>
  );
}
