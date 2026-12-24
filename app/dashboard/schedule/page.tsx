"use client";

import React, { useState } from "react";
import { useWeeklyScheduleQuery } from "@/hooks/api";
import { ScheduleHeader } from "./(components)/ScheduleHeader";
import { WeeklyScheduleGrid } from "./(components)/WeeklyScheduleGrid";

export default function SchedulePage() {
  const { data: remoteSchedules, isLoading } = useWeeklyScheduleQuery();
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const schedules = remoteSchedules ?? [];

  return (
    <div className="space-y-6 pb-12 font-sans select-none">
      <ScheduleHeader />

      <WeeklyScheduleGrid
        schedules={schedules}
        isLoading={isLoading}
        activeKey={activeKey}
        onActiveKeyChange={setActiveKey}
      />
    </div>
  );
}
