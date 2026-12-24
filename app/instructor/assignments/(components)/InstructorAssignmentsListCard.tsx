"use client";

import React from "react";
import {
  Award,
  Calendar,
  ClipboardCheck,
  Edit2,
  ExternalLink,
  FileCheck2,
  Link as LinkIcon,
  Trash2,
} from "lucide-react";
import type {
  AssignmentItem,
  EnrollmentItem,
  ProgramItem,
} from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  ASSIGNMENT_TOPIC_OPTIONS,
  INSTRUCTOR_ASSIGNMENTS_HEADER,
} from "@/constants/instructor/assignments";

export const extractEntityId = (val: unknown): string => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && "_id" in val && val._id) {
    return String(val._id);
  }
  return "";
};

export interface EnrolledCourseStudent {
  name: string;
  email: string;
}

export function getEnrolledStudentsForCourse(
  assignment: AssignmentItem,
  enrollments: EnrollmentItem[]
): EnrolledCourseStudent[] {
  const cid = extractEntityId(assignment.courseId || assignment.programId);
  const cTitleLower = (
    assignment.courseTitle ||
    assignment.course ||
    ""
  ).toLowerCase();
  const seen = new Set<string>();
  const students: EnrolledCourseStudent[] = [];

  for (const enr of enrollments) {
    const pid = extractEntityId(enr.programId);
    const matches =
      (cid && pid === cid) ||
      (cTitleLower && enr.programTitle?.toLowerCase() === cTitleLower);
    if (!matches) continue;
    const email = (enr.studentEmail || "").toLowerCase().trim();
    const key = email || enr.studentName || enr._id;
    if (seen.has(key)) continue;
    seen.add(key);
    students.push({
      name: enr.studentName || email.split("@")[0] || "Student",
      email,
    });
  }
  return students;
}

interface InstructorAssignmentsListCardProps {
  assignments: AssignmentItem[];
  programs: ProgramItem[];
  enrollments: EnrollmentItem[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  courseFilter: string;
  onCourseFilterChange: (value: string) => void;
  topicFilter: string;
  onTopicFilterChange: (value: string) => void;
  onReview: (item: AssignmentItem) => void;
  onEdit: (item: AssignmentItem) => void;
  onDelete: (item: AssignmentItem) => void;
}

export function InstructorAssignmentsListCard({
  assignments,
  programs,
  enrollments,
  isLoading,
  searchQuery,
  onSearchChange,
  courseFilter,
  onCourseFilterChange,
  topicFilter,
  onTopicFilterChange,
  onReview,
  onEdit,
  onDelete,
}: InstructorAssignmentsListCardProps) {
  const hasFilters =
    Boolean(searchQuery.trim()) ||
    courseFilter !== "all" ||
    topicFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={INSTRUCTOR_ASSIGNMENTS_HEADER.searchPlaceholder}
          />
        }
        showReset={hasFilters}
        onReset={() => {
          onSearchChange("");
          onCourseFilterChange("all");
          onTopicFilterChange("all");
        }}
      >
        <FilterSelect
          label="Course"
          value={courseFilter}
          onChange={onCourseFilterChange}
          options={[
            { value: "all", label: INSTRUCTOR_ASSIGNMENTS_HEADER.allCoursesLabel },
            ...programs.map((p) => ({ value: p._id, label: p.title })),
          ]}
        />
        <FilterSelect
          label="Topic"
          value={topicFilter}
          onChange={onTopicFilterChange}
          options={[
            { value: "all", label: INSTRUCTOR_ASSIGNMENTS_HEADER.allTopicsLabel },
            ...ASSIGNMENT_TOPIC_OPTIONS.map((t) => ({ value: t, label: t })),
          ]}
        />
      </TableToolbar>

      <div className="p-4 sm:p-5 space-y-3.5">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))
        ) : programs.length === 0 ? (
          <div className="py-12 text-center space-y-2 text-slate-500">
            <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              No courses assigned yet
            </p>
            <p className="text-xs text-slate-400">
              Once Admin connects a Program to your account, you can post
              assignments here.
            </p>
          </div>
        ) : assignments.length === 0 ? (
          <div className="py-12 text-center space-y-2 text-slate-500">
            <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              No assignments posted yet
            </p>
            <p className="text-xs text-slate-400">
              Click &quot;{INSTRUCTOR_ASSIGNMENTS_HEADER.createButtonLabel}
              &quot; above to assign work to your enrolled students.
            </p>
          </div>
        ) : (
          assignments.map((item) => {
            const enrolledForCourse = getEnrolledStudentsForCourse(
              item,
              enrollments
            );
            const submissions = item.submissions ?? [];
            const turnedInCount = submissions.length;
            const gradedCount = submissions.filter(
              (s) => s.status === "reviewed"
            ).length;
            const notTurnedInCount = Math.max(
              0,
              enrolledForCourse.length - turnedInCount
            );

            return (
              <div
                key={item._id}
                className="rounded-2xl border border-slate-200/90 hover:border-[#0A5C4C]/40 bg-slate-50/40 hover:bg-white p-4 sm:p-5 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className="bg-[#EAF5F2] text-[#0A5C4C] border-emerald-200/80 text-[11px] font-bold"
                    >
                      {item.topic || "Homework"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="bg-white text-slate-700 border-slate-200 text-[11px] font-semibold"
                    >
                      {item.courseTitle || item.course}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      Due: {item.dueDate}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                      <Award className="w-3 h-3 text-slate-400" />
                      {item.maxPoints ?? 100} pts
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-[#0B1E2B] font-display">
                    {item.title}
                  </h3>

                  {(item.description || item.meta) && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.description || item.meta}
                    </p>
                  )}

                  {item.referenceUrl && (
                    <a
                      href={item.referenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0A5C4C] hover:underline pt-0.5"
                    >
                      <LinkIcon className="w-3 h-3" />
                      <span>Reference material</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-3 lg:pt-0 lg:pl-5">
                  <div className="flex items-center gap-4 text-center">
                    <div>
                      <div className="text-lg font-black text-[#0A5C4C] font-display leading-none">
                        {turnedInCount}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 uppercase mt-1">
                        Turned in
                      </div>
                    </div>
                    <div className="w-px h-7 bg-slate-200" />
                    <div>
                      <div className="text-lg font-black text-slate-700 font-display leading-none">
                        {notTurnedInCount}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 uppercase mt-1">
                        Assigned
                      </div>
                    </div>
                    <div className="w-px h-7 bg-slate-200" />
                    <div>
                      <div className="text-lg font-black text-emerald-700 font-display leading-none">
                        {gradedCount}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-400 uppercase mt-1">
                        Graded
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 ml-auto">
                    <button
                      type="button"
                      onClick={() => onReview(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>Review Work</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="p-2 hover:bg-emerald-50 rounded-xl text-emerald-700 cursor-pointer"
                      title="Edit Assignment"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      className="p-2 hover:bg-rose-50 rounded-xl text-rose-600 cursor-pointer"
                      title="Delete Assignment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
