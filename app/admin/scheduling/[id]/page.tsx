"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";
import {
  useDeleteScheduleMutation,
  useScheduleDetailQuery,
  useUpdateScheduleMutation,
} from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  createBlankScheduleForm,
  extractScheduleRefId,
  parseTimeToHours,
  SCHEDULE_DAYS,
  type ScheduleFormState,
} from "@/constants/admin/scheduling";
import { ScheduleDetailHeader } from "./(components)/Header";
import { ScheduleInformation } from "./(components)/ScheduleInformation";

export default function AdminScheduleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = decodeURIComponent(String(params?.id || ""));

  const { data: item, isLoading } = useScheduleDetailQuery(id);
  const updateMutation = useUpdateScheduleMutation();
  const deleteMutation = useDeleteScheduleMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<ScheduleFormState>(
    createBlankScheduleForm
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  useEffect(() => {
    if (item) {
      setFormState({
        id: item._id,
        programId: extractScheduleRefId(item.programId),
        courseCode: item.courseCode || "",
        courseTitle: item.courseTitle || "",
        tutorId: extractScheduleRefId(item.tutorId),
        tutorName: item.tutorName || "",
        dayIndex: item.dayIndex || 1,
        startTime: item.startTime || "10:00",
        endTime: item.endTime || "11:30",
        section: item.section || "SEC-1",
        teachingType: item.teachingType || "LECT",
        buildingRoom: item.buildingRoom || "Online Classroom",
        status: item.status || "scheduled",
      });
    }
  }, [item]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    const startH = parseTimeToHours(formState.startTime);
    const endH = parseTimeToHours(formState.endTime);
    if (endH <= startH) {
      setErrorNotice("End time must be later than start time.");
      setTimeout(() => setErrorNotice(null), 4000);
      return;
    }

    const dayObj =
      SCHEDULE_DAYS.find((d) => d.index === Number(formState.dayIndex)) ||
      SCHEDULE_DAYS[0];

    try {
      await updateMutation.mutateAsync({
        id: item._id,
        payload: {
          courseCode: formState.courseCode.trim().toUpperCase() || "COURSE",
          courseTitle: formState.courseTitle.trim(),
          tutorName: formState.tutorName.trim() || "Academic Mentor",
          dayIndex: dayObj.index,
          dayLabel: dayObj.short,
          startTime: formState.startTime.trim(),
          endTime: formState.endTime.trim(),
          startHour: Number(startH.toFixed(2)),
          durationHours: Number(Math.max(0.5, endH - startH).toFixed(2)),
          section: formState.section.trim() || "SEC-1",
          teachingType: formState.teachingType,
          buildingRoom: formState.buildingRoom.trim() || "Online Classroom",
          status: formState.status,
        },
      });
      setIsEditing(false);
      setNotice("Schedule updated.");
      setTimeout(() => setNotice(null), 3500);
    } catch (err: unknown) {
      setErrorNotice(
        err instanceof Error ? err.message : "Failed to update schedule."
      );
      setTimeout(() => setErrorNotice(null), 4000);
    }
  };

  const handleDelete = async () => {
    if (!item) return;
    try {
      await deleteMutation.mutateAsync(item._id);
      router.push("/admin/scheduling");
    } catch (err: unknown) {
      setErrorNotice(
        err instanceof Error ? err.message : "Failed to delete schedule."
      );
      setTimeout(() => setErrorNotice(null), 4000);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto" />
        <h2 className="text-lg font-black text-slate-900 font-display">
          Schedule Not Found
        </h2>
        <Link
          href="/admin/scheduling"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Scheduling</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {errorNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-rose-950 text-rose-200 border border-rose-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      <ScheduleDetailHeader
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing((prev) => !prev)}
        isDeleting={deleteMutation.isPending}
        onDelete={handleDelete}
      />

      <ScheduleInformation
        item={item}
        isEditing={isEditing}
        formState={formState}
        onFormChange={setFormState}
        isSaving={updateMutation.isPending}
        onSubmit={handleSave}
      />
    </div>
  );
}
