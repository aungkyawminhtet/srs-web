"use client";

import React, { useState } from "react";
import {
  Search,
  Download,
  Bookmark,
  BookmarkCheck,
  Library,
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
import { useLibraryQuery, useToggleSaveLibraryMutation } from "@/hooks/api";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

export default function LearningLibraryPage() {
  const { data: serverItems, isLoading } = useLibraryQuery();
  const toggleSaveMutation = useToggleSaveLibraryMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const items = serverItems ?? [];

  const filtered = items.filter((item) => {
    const fileType = item.fileType || (item as any).type || "document";
    const isSaved = item.isSaved || (item as any).isSavedByUser;

    if (typeFilter === "saved") {
      if (!isSaved) return false;
    } else if (typeFilter !== "all" && fileType !== typeFilter) {
      return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.courseTitle || (item as any).course || "").toLowerCase().includes(q)
    );
  });

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || typeFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Learning library
        </h1>
      </div>

      {/* Materials Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search title or course..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setTypeFilter("all");
          }}
        >
          <FilterSelect
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "all", label: "All Materials" },
              { value: "pdf", label: "PDF" },
              { value: "document", label: "Document" },
              { value: "image", label: "Image / Diagram" },
              { value: "video", label: "Video" },
              { value: "saved", label: "Saved" },
            ]}
          />
        </TableToolbar>

        <Table className="text-xs">
          <TableHeader className="bg-slate-50/75">
            <TableRow>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">Resource</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Course</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Type</TableHead>
              <TableHead className="py-3.5 px-3 font-bold text-slate-500">Uploaded By</TableHead>
              <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="py-4 px-4"><Skeleton className="h-4 w-52" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-36" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell className="py-4 px-3"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="py-4 px-4 text-right"><Skeleton className="h-7 w-20 ml-auto rounded-lg" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-slate-400">
                  <Library className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                  <div>No learning materials available yet.</div>
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((item) => {
                const fileType = item.fileType || (item as any).type || "document";
                const isSaved = item.isSaved || (item as any).isSavedByUser;
                const course = item.courseTitle || (item as any).course || "General";

                return (
                  <TableRow key={item._id} className="hover:bg-slate-50/60">
                    <TableCell className="py-4 px-4">
                      <div className="font-bold text-slate-900">{item.title}</div>
                      {item.fileSize && (
                        <div className="text-[11px] text-slate-400">{item.fileSize}</div>
                      )}
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-600">{course}</TableCell>
                    <TableCell className="py-4 px-3">
                      <Badge variant="outline" className="uppercase font-mono text-[10px] bg-slate-50">
                        {fileType}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 px-3 text-slate-600">
                      {item.uploadedBy || "Advisor"}
                    </TableCell>
                    <TableCell className="py-4 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleSaveMutation.mutate(item._id)}
                          className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-500 hover:text-amber-600 cursor-pointer"
                          title={isSaved ? "Saved" : "Save"}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-amber-600 fill-amber-600" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                        {item.fileUrl && item.fileUrl !== "#" && (
                          <a
                            href={item.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0A5C4C] hover:bg-[#08483B] text-white font-bold"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Open</span>
                          </a>
                        )}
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
    </div>
  );
}
