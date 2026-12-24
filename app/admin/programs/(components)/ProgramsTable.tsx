"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Edit2, Eye, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";
import {
  PROGRAMS_TABLE_HEADERS,
  PROGRAM_DEFAULTS,
  PROGRAM_STATUS_FILTER_OPTIONS,
  type AdminProgramRow,
} from "@/constants/admin/programs";

interface ProgramsTableProps {
  programs: AdminProgramRow[];
  isLoading: boolean;
  subjectOptions: string[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedTab: string;
  onSelectedTabChange: (value: string) => void;
  subjectFilter: string;
  onSubjectFilterChange: (value: string) => void;
  onEdit: (program: AdminProgramRow) => void;
  onDelete: (program: AdminProgramRow) => void;
}

export function ProgramsTable({
  programs,
  isLoading,
  subjectOptions,
  searchQuery,
  onSearchChange,
  selectedTab,
  onSelectedTabChange,
  subjectFilter,
  onSubjectFilterChange,
  onEdit,
  onDelete,
}: ProgramsTableProps) {
  const pagination = usePagination(programs, PROGRAM_DEFAULTS.pageSize);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedTab !== "all" ||
    subjectFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search title, subject, grades..."
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onSelectedTabChange("all");
          onSubjectFilterChange("all");
        }}
      >
        <FilterSelect
          label="Subject"
          value={subjectFilter}
          onChange={onSubjectFilterChange}
          options={[
            { value: "all", label: "All Subjects" },
            ...subjectOptions.map((s) => ({ value: s, label: s })),
          ]}
        />
        <FilterSelect
          label="Status"
          value={selectedTab}
          onChange={onSelectedTabChange}
          options={PROGRAM_STATUS_FILTER_OPTIONS}
        />
      </TableToolbar>

      <div className="overflow-x-auto">
        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              {PROGRAMS_TABLE_HEADERS.map((header, idx) => (
                <TableHead
                  key={header}
                  className={`py-3.5 px-4 font-bold text-slate-500 ${
                    idx === PROGRAMS_TABLE_HEADERS.length - 1 ? "text-right" : ""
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
                <TableRow key={`prog-skeleton-${idx}`}>
                  <TableCell className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-14 h-10 rounded-xl shrink-0" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-44" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-6 w-24 rounded-md" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <Skeleton className="h-7 w-20 ml-auto rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : programs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                    <BookOpen className="w-8 h-8 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">
                      No programs found
                    </p>
                    <p className="text-xs text-slate-400">
                      Click &quot;Add Program&quot; above to create your first
                      program pathway.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((program) => {
                const fullOutline = `${program.delivery} · ${program.syllabus.length} modules`;
                const shortOutline =
                  fullOutline.length > 25
                    ? `${fullOutline.slice(0, 25).trimEnd()}...`
                    : fullOutline;

                return (
                  <TableRow
                    key={program.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <TableCell className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                          {program.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={program.thumbnail}
                              alt={program.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#0A5C4C] bg-emerald-50 text-[10px] font-bold">
                              SRS
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <Link
                            href={`/programs/${program.id}`}
                            target="_blank"
                            className="font-bold text-slate-900 hover:text-[#0A5C4C] text-sm truncate block"
                          >
                            {program.name}
                          </Link>
                          <div
                            title={fullOutline}
                            className="text-[11px] text-slate-500 truncate mt-0.5"
                          >
                            {shortOutline}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className="font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60 text-[11px]"
                      >
                        {program.subject}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{program.mentorsCount}</span>
                      </span>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Link
                        href={`/admin/students?tab=students&program=${encodeURIComponent(program.name)}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200/80 text-sky-700 text-xs font-bold transition-colors"
                        title={`View ${program.studentsCount} enrolled student(s) in ${program.name}`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{program.studentsCount}</span>
                      </Link>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 font-semibold text-slate-700">
                      {program.grades}
                    </TableCell>

                    <TableCell className="py-3.5 px-4 font-bold text-slate-900">
                      {program.price}
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <div className="w-28 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-slate-600">
                            {program.completedModules}/{program.totalModules}
                          </span>
                          <span className="font-mono font-bold text-sky-700">
                            {program.progress}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              program.progress === 100
                                ? "bg-emerald-500"
                                : "bg-sky-500"
                            }`}
                            style={{ width: `${program.progress}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="outline"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          program.state === "Published"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            program.state === "Published"
                              ? "bg-emerald-600"
                              : "bg-amber-600"
                          }`}
                        />
                        {program.state}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/programs/${program.id}`}
                          className="p-1.5 hover:bg-sky-50 rounded-lg text-slate-600 hover:text-sky-700 transition-colors"
                          title="View Program Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onEdit(program)}
                          className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-700 transition-colors cursor-pointer"
                          title="Edit Full Program Details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(program)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 transition-colors cursor-pointer"
                          title="Delete Program"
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
