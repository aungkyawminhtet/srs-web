"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import {
  REPORT_CHART_COLORS,
  REPORT_PROGRAM_ATTENDANCE,
  REPORT_REVENUE_BARS,
} from "@/constants/admin/reports";

export function ReportChartsGrid() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1E2B]">Invoiced revenue</h2>
          <Link
            href="/admin/payments"
            className="text-xs font-semibold text-[#0A5C4C] hover:underline flex items-center gap-1"
          >
            <span>View ledger</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <div className="pt-4 pb-6">
          <div className="flex items-end justify-between gap-3 h-44 border-b border-slate-100 px-4">
            {REPORT_REVENUE_BARS.map((bar) => (
              <div
                key={bar.month}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
              >
                <span className="text-[11px] font-bold text-slate-700">
                  {bar.amount}
                </span>
                <div
                  className={`w-full max-w-[48px] rounded-t-lg transition-all ${
                    bar.current
                      ? REPORT_CHART_COLORS.currentBarClass
                      : REPORT_CHART_COLORS.historicalBarClass
                  }`}
                  style={{ height: `${bar.height}%` }}
                />
                <span className="text-[11px] font-medium text-slate-500 -mb-6">
                  {bar.month}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#0B1E2B]">
          Attendance by program
        </h3>

        <div className="space-y-3.5 pt-1">
          {REPORT_PROGRAM_ATTENDANCE.map((item) => (
            <div key={item.program} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  {item.program}
                </span>
                <span className="text-slate-600 font-bold">
                  {item.percent} ·{" "}
                  <span className="font-normal text-slate-400">
                    {item.score}
                  </span>
                </span>
              </div>
              <div
                className={`h-2 w-full ${REPORT_CHART_COLORS.progressTrackClass} rounded-full overflow-hidden`}
              >
                <div
                  className={`h-full ${REPORT_CHART_COLORS.progressFillClass} rounded-full`}
                  style={{ width: `${item.width}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
