"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useEnrollmentDetailQuery, useSchedulesQuery } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import { AttendanceDetailHeader } from "./(components)/Header";
import { AttendanceInformation } from "./(components)/AttendanceInformation";

export default function AdminAttendanceDetailPage() {
  const params = useParams();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: enrollment, isLoading } = useEnrollmentDetailQuery(id);

  const programId = useMemo(() => {
    if (!enrollment) return "";
    return typeof enrollment.programId === "string"
      ? enrollment.programId
      : enrollment.programId?._id || "";
  }, [enrollment]);

  const { data: allSchedules, isLoading: isSchedulesLoading } =
    useSchedulesQuery(programId ? { programId } : { all: "true" });

  const matchedSchedules = useMemo(() => {
    const list = allSchedules ?? [];
    if (!enrollment) return [];
    return list.filter((sched) => {
      const schedProgramId =
        typeof sched.programId === "string"
          ? sched.programId
          : sched.programId?._id || "";
      if (programId && schedProgramId === programId) return true;
      if (sched.studentId && sched.studentId === enrollment.studentId) {
        return true;
      }
      return (
        sched.courseTitle.toLowerCase() ===
        enrollment.programTitle.toLowerCase()
      );
    });
  }, [allSchedules, enrollment, programId]);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Attendance Record Not Found
        </h2>
        <Link
          href="/admin/attendance"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Attendance &amp; Progress</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      <AttendanceDetailHeader
        studentId={enrollment.studentId || enrollment.studentEmail}
        programId={programId}
      />

      <AttendanceInformation
        enrollment={enrollment}
        schedules={matchedSchedules}
        isSchedulesLoading={isSchedulesLoading}
      />
    </div>
  );
}
