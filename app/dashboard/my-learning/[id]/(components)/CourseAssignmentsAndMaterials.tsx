"use client";

import React from "react";
import Link from "next/link";
import { FileCheck2, Library, ArrowUpRight, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AssignmentItem, LibraryItem } from "@/lib/api/types";
import { COURSE_WORKSPACE_LABELS } from "@/constants/dashboard/my-learning";

interface CourseAssignmentsAndMaterialsProps {
  assignments: AssignmentItem[];
  materials: LibraryItem[];
}

export function CourseAssignmentsAndMaterials({
  assignments,
  materials,
}: CourseAssignmentsAndMaterialsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Course Assignments */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#0A5C4C]" />
            <h2 className="text-sm font-bold text-[#0B1E2B] font-display">
              {COURSE_WORKSPACE_LABELS.assignmentsHeading} ({assignments.length})
            </h2>
          </div>
          <Link
            href="/dashboard/assignments"
            className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
          >
            <span>All assignments</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {assignments.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            {COURSE_WORKSPACE_LABELS.noAssignmentsText}
          </div>
        ) : (
          <div className="space-y-2.5">
            {assignments.map((asg) => (
              <Link
                key={asg._id}
                href={`/dashboard/assignments/${asg._id}`}
                className="block p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-[#0A5C4C]/40 transition-all text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 truncate">
                    {asg.title}
                  </span>
                  <Badge
                    variant="outline"
                    className="bg-sky-50 text-sky-700 border-sky-200 text-[10px] shrink-0"
                  >
                    {asg.topic || "Homework"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Due: {asg.dueDate}
                  </span>
                  <span className="font-bold text-[#0A5C4C]">
                    View details →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Course Library Materials */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Library className="w-4 h-4 text-[#0A5C4C]" />
            <h2 className="text-sm font-bold text-[#0B1E2B] font-display">
              {COURSE_WORKSPACE_LABELS.materialsHeading} ({materials.length})
            </h2>
          </div>
          <Link
            href="/dashboard/library"
            className="text-xs font-bold text-[#0A5C4C] hover:underline inline-flex items-center gap-1"
          >
            <span>Open library</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {materials.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            {COURSE_WORKSPACE_LABELS.noMaterialsText}
          </div>
        ) : (
          <div className="space-y-2.5">
            {materials.map((item) => (
              <Link
                key={item._id}
                href={`/dashboard/library/${item._id}`}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-[#0A5C4C]/40 transition-all text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {item.uploadedBy || "Instructor"}
                    {item.fileSize ? ` · ${item.fileSize}` : ""}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="uppercase font-mono text-[10px] bg-white shrink-0"
                >
                  {item.fileType || "document"}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
