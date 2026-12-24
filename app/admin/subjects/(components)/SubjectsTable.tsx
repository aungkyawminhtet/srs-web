"use client";

import React from "react";
import Link from "next/link";
import {
  BookMarked,
  BookOpen,
  Edit,
  Eye,
  FolderOpen,
  Trash2,
} from "lucide-react";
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
import type { ProgramItem, SubjectItem } from "@/lib/api/types";
import {
  SUBJECTS_PAGE_SIZE,
  SUBJECTS_TABLE_HEADERS,
  SUBJECT_CATEGORY_FILTER_OPTIONS,
  SUBJECT_ICON_MAP,
  SUBJECT_STATUS_FILTER_OPTIONS,
} from "@/constants/admin/subjects";

interface SubjectsTableProps {
  subjects: SubjectItem[];
  isLoading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  getConnectedProgramsForSubject: (subject: SubjectItem) => ProgramItem[];
  onEdit: (subject: SubjectItem) => void;
  onDelete: (subjectId: string) => void;
}

export function SubjectsTable({
  subjects,
  isLoading,
  searchTerm,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  getConnectedProgramsForSubject,
  onEdit,
  onDelete,
}: SubjectsTableProps) {
  const pagination = usePagination(subjects, SUBJECTS_PAGE_SIZE);
  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    categoryFilter !== "all" ||
    statusFilter !== "all";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <TableToolbar
        search={
          <SearchInput
            value={searchTerm}
            onChange={onSearchChange}
            placeholder="Search name, code, description..."
          />
        }
        showReset={hasActiveFilters}
        onReset={() => {
          onSearchChange("");
          onCategoryFilterChange("all");
          onStatusFilterChange("all");
        }}
      >
        <FilterSelect
          label="Category"
          value={categoryFilter}
          onChange={onCategoryFilterChange}
          options={SUBJECT_CATEGORY_FILTER_OPTIONS}
        />
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={SUBJECT_STATUS_FILTER_OPTIONS}
        />
      </TableToolbar>

      <Table>
        <TableHeader className="bg-slate-50/80">
          <TableRow>
            {SUBJECTS_TABLE_HEADERS.map((header, idx) => (
              <TableHead
                key={header}
                className={
                  idx === 0
                    ? "w-[280px]"
                    : idx === SUBJECTS_TABLE_HEADERS.length - 1
                      ? "text-right"
                      : undefined
                }
              >
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <TableRow key={idx}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-xl" />
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-16 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-20 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-36 rounded-md" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-8 w-20 ml-auto rounded-lg" />
                </TableCell>
              </TableRow>
            ))
          ) : subjects.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-48 text-center">
                <div className="flex flex-col items-center justify-center text-slate-400">
                  <BookMarked className="w-8 h-8 mb-2 stroke-[1.5]" />
                  <p className="text-sm font-semibold text-slate-600">
                    No subjects found
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {searchTerm
                      ? "Try modifying your search query or filters"
                      : "Click 'Add Subject' above to create one."}
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            pagination.pageItems.map((subject) => {
              const IconComp =
                SUBJECT_ICON_MAP[subject.icon || subject.iconName || ""] ||
                BookOpen;
              const subjectName =
                subject.name || subject.title || "Unnamed Subject";
              const connectedProgs = getConnectedProgramsForSubject(subject);

              return (
                <TableRow
                  key={subject._id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3.5">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs"
                        style={{
                          backgroundColor: `${subject.color || "#0A5C4C"}15`,
                          color: subject.color || "#0A5C4C",
                        }}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/subjects/${subject._id}`}
                          className="font-bold text-slate-900 text-sm hover:text-[#0A5C4C] transition-colors truncate block"
                        >
                          {subjectName}
                        </Link>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {subject.gradeLevel || "Grades K-12"} ·{" "}
                          {subject.description}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className="font-mono text-xs font-bold bg-slate-50"
                    >
                      {subject.code || "N/A"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="secondary"
                      className="text-[11px] font-semibold bg-teal-50 text-teal-800 border-teal-200/60"
                    >
                      {subject.category || "General"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {connectedProgs.length === 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>{subject.programsCount ?? 0} linked</span>
                      </span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {connectedProgs.slice(0, 2).map((p) => (
                          <Link
                            key={p._id}
                            href={`/admin/programs/${p._id}`}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-semibold hover:bg-emerald-100 transition-colors"
                          >
                            {p.title}
                          </Link>
                        ))}
                        {connectedProgs.length > 2 && (
                          <span className="text-[11px] font-semibold text-slate-400">
                            +{connectedProgs.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </TableCell>

                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        subject.status !== "archived"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-500 border border-slate-200"
                      }`}
                    >
                      {subject.status !== "archived" ? "Active" : "Archived"}
                    </span>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/subjects/${subject._id}`}
                        title="View subject details"
                        className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(subject)}
                        title="Edit subject & connected programs"
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(subject._id)}
                        title="Delete subject"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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
