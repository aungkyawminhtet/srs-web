"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, ExternalLink } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { usePagination } from "@/hooks/usePagination";
import { TablePagination } from "@/components/shared/TablePagination";
import {
  TableToolbar,
  SearchInput,
  FilterSelect,
} from "@/components/shared/TableToolbar";

const SITE_PAGES = [
  {
    id: "PG-1",
    title: "Home",
    route: "/",
    locale: "English",
    version: "v3.0",
    state: "Published",
    editedBy: "Jamie Lee",
  },
  {
    id: "PG-2",
    title: "Programs",
    route: "/programs",
    locale: "English",
    version: "v2.4",
    state: "Published",
    editedBy: "Sofia Diaz",
  },
  {
    id: "PG-3",
    title: "Subjects",
    route: "/subjects",
    locale: "English",
    version: "v2.1",
    state: "Published",
    editedBy: "Jamie Lee",
  },
  {
    id: "PG-4",
    title: "Tutors",
    route: "/tutors",
    locale: "English",
    version: "v1.8",
    state: "Published",
    editedBy: "Avery Stone",
  },
  {
    id: "PG-5",
    title: "About Fun and Learn",
    route: "/about",
    locale: "English",
    version: "v1.2",
    state: "Published",
    editedBy: "Jamie Lee",
  },
  {
    id: "PG-6",
    title: "Pricing & Plans",
    route: "/pricing",
    locale: "English",
    version: "v1.5",
    state: "Ready for review",
    editedBy: "Morgan Reed",
  },
];

export default function AdminWebsiteContentPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("all");

  const filteredPages = useMemo(() => {
    return SITE_PAGES.filter((p) => {
      if (stateFilter !== "all" && p.state !== stateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.route.toLowerCase().includes(q) ||
          p.editedBy.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, stateFilter]);

  const pagination = usePagination(filteredPages, 50);
  const hasActiveFilters = Boolean(searchQuery.trim()) || stateFilter !== "all";

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Website content
        </h1>
        <Link
          href="/"
          target="_blank"
          className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all inline-flex items-center gap-1.5"
        >
          <Eye className="w-3.5 h-3.5 text-[#0A5C4C]" />
          <span>Preview Site</span>
        </Link>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Pages
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {SITE_PAGES.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Published
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {SITE_PAGES.filter((p) => p.state === "Published").length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            In Review
          </div>
          <div className="text-2xl font-black text-amber-700 mt-1 font-display">
            {SITE_PAGES.filter((p) => p.state !== "Published").length}
          </div>
        </div>
      </div>

      {/* Pages & publishing history */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search page title, route, editor..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setStateFilter("all");
          }}
        >
          <FilterSelect
            label="State"
            value={stateFilter}
            onChange={setStateFilter}
            options={[
              { value: "all", label: "All" },
              { value: "Published", label: "Published" },
              { value: "Ready for review", label: "Ready for review" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Page
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Route
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Locale
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Version
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  State
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Edited By
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {pagination.pageItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-10 text-center text-slate-400"
                  >
                    No website pages match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((p) => (
                  <TableRow key={p.id} className="hover:bg-slate-50/70">
                    <TableCell className="py-3.5 px-4 font-bold text-[#0B1E2B]">
                      {p.title}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 font-mono text-slate-600">
                      {p.route}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700 font-medium">
                      {p.locale}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600 font-mono">
                      {p.version}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="secondary"
                        className={`text-[11px] font-semibold border-none ${
                          p.state === "Published"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.state}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {p.editedBy}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <Link
                        href={p.route}
                        target="_blank"
                        className="inline-flex items-center gap-1 font-semibold text-[#0A5C4C] hover:underline"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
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
    </div>
  );
}
