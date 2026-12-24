"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Eye, GraduationCap, Star, Trash2 } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import type { ProgramItem, TutorItem } from "@/lib/api/types";
import {
  TUTORS_TABLE_HEADERS,
  TUTOR_DEFAULTS,
  TUTOR_STATUS_FILTER_OPTIONS,
} from "@/constants/admin/tutors";

interface TutorsTableProps {
  tutors: TutorItem[];
  totalTutorsCount: number;
  isLoading: boolean;
  subjectOptions: string[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  subjectFilter: string;
  onSubjectFilterChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  resolveTutorPrograms: (tutor: TutorItem) => ProgramItem[];
  onEdit: (tutor: TutorItem) => void;
  onDelete: (tutor: TutorItem) => void;
}

export function TutorsTable({
  tutors,
  totalTutorsCount,
  isLoading,
  subjectOptions,
  searchQuery,
  onSearchChange,
  subjectFilter,
  onSubjectFilterChange,
  statusFilter,
  onStatusFilterChange,
  resolveTutorPrograms,
  onEdit,
  onDelete,
}: TutorsTableProps) {
  const pagination = usePagination(tutors, TUTOR_DEFAULTS.pageSize);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    subjectFilter !== "all" ||
    statusFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search name, email, role, subject..."
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onSubjectFilterChange("all");
          onStatusFilterChange("all");
        }}
      >
        <FilterSelect
          label="Subject"
          value={subjectFilter}
          onChange={onSubjectFilterChange}
          options={[
            { value: "all", label: "All Subjects" },
            ...subjectOptions.map((sub) => ({ value: sub, label: sub })),
          ]}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={TUTOR_STATUS_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {TUTORS_TABLE_HEADERS.map((header, idx) => (
                <TableHead
                  key={header}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    idx === TUTORS_TABLE_HEADERS.length - 1 ? "text-right" : ""
                  }`}
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <TableRow key={`tutor-skel-${idx}`}>
                  <TableCell className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-40" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-24 rounded-md" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-28 rounded-md" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : tutors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                    <GraduationCap className="w-8 h-8 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">
                      {totalTutorsCount === 0
                        ? "No instructors created yet"
                        : "No instructors match your filters"}
                    </p>
                    <p className="text-xs text-slate-400">
                      Click &quot;Create Instructor&quot; to add an instructor
                      account and connect Programs &amp; Subjects.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((tutor) => {
                const initials = tutor.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const specs =
                  tutor.specialization && tutor.specialization.length > 0
                    ? tutor.specialization
                    : tutor.subject
                      ? [tutor.subject]
                      : ["General"];
                const linkedProgs = resolveTutorPrograms(tutor);
                const isActive =
                  (tutor.status ||
                    (tutor.isActive === false ? "inactive" : "active")) ===
                  "active";

                return (
                  <TableRow
                    key={tutor._id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EAF5F2] text-[#0A5C4C] font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                          {tutor.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={tutor.avatar}
                              alt={tutor.name}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <span>{initials}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/tutors/${tutor._id}`}
                            className="font-bold text-slate-900 hover:text-[#0A5C4C] text-sm truncate block"
                          >
                            {tutor.name}
                          </Link>
                          <div className="text-[11px] text-slate-500 truncate">
                            {tutor.email || tutor.title || "—"}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {specs.slice(0, 2).map((sub, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border-emerald-200/70 text-[11px]"
                          >
                            {sub}
                          </Badge>
                        ))}
                        {specs.length > 2 && (
                          <span className="text-[11px] text-slate-400 font-semibold self-center">
                            +{specs.length - 2}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      {linkedProgs.length === 0 ? (
                        <span className="text-[11px] text-slate-400 italic">
                          Not connected
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {linkedProgs.slice(0, 2).map((prog) => (
                            <Link
                              key={prog._id}
                              href={`/programs/${prog._id}`}
                              target="_blank"
                              className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#0A5C4C] border border-slate-200 text-[11px] font-semibold transition-colors"
                            >
                              {prog.title}
                            </Link>
                          ))}
                          {linkedProgs.length > 2 && (
                            <span className="text-[11px] text-slate-400 font-semibold self-center">
                              +{linkedProgs.length - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">
                          {tutor.experienceYears ??
                            TUTOR_DEFAULTS.fallbackExperienceYears}{" "}
                          yrs
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {(
                            tutor.rating ?? TUTOR_DEFAULTS.fallbackRating
                          ).toFixed(1)}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isActive
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActive ? "bg-emerald-600" : "bg-slate-400"
                          }`}
                        />
                        {isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/tutors/${tutor._id}`}
                          className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(tutor)}
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                          title="Edit Instructor & Connections"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tutor)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                          title="Delete Instructor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
