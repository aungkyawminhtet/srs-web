"use client";

import React, { useMemo, useState } from "react";
import { Plus, Eye, X, Trash2, BookOpen } from "lucide-react";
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
import { FormSelect } from "@/components/shared/CustomSelect";

interface ResourceItem {
  id: string;
  name: string;
  program: string;
  tutor: string;
  type: "Worksheet" | "Interactive" | "Quiz" | "Lesson guide" | "Project";
  version: string;
  state: "Published" | "In review" | "Draft";
  instructions: string;
}

const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: "RES-031",
    name: "Multi-step equations · Practice 03",
    program: "Algebra I",
    tutor: "Lin Chen",
    type: "Worksheet",
    version: "v1.2",
    state: "Published",
    instructions:
      "Show your steps. Check each solution by substituting it into the equation.",
  },
  {
    id: "RES-032",
    name: "Graph it: slope & intercepts",
    program: "Algebra I",
    tutor: "Lin Chen",
    type: "Interactive",
    version: "v1.0",
    state: "Published",
    instructions: "Drag points to plot the line and discover the slope m.",
  },
  {
    id: "RES-033",
    name: "Equation warm-up",
    program: "Algebra I",
    tutor: "Lin Chen",
    type: "Quiz",
    version: "v2.1",
    state: "Published",
    instructions: "Quick 8-question warm-up before live session.",
  },
  {
    id: "RES-045",
    name: "Water & materials · Lesson guide",
    program: "Science explorers",
    tutor: "Thiri Aung",
    type: "Lesson guide",
    version: "v1.3",
    state: "Published",
    instructions: "Hands-on guided experiment protocol for Grade 3–6.",
  },
  {
    id: "RES-058",
    name: "Find your evidence",
    program: "Reading & writing",
    tutor: "Daniel Brooks",
    type: "Worksheet",
    version: "v1.1",
    state: "In review",
    instructions: "Highlight quotes that directly support your central thesis.",
  },
  {
    id: "RES-062",
    name: "Loops & patterns",
    program: "Creative computing",
    tutor: "Alex Rivera",
    type: "Project",
    version: "v0.3",
    state: "Draft",
    instructions: "Build a geometric spiral pattern using nested loops.",
  },
];

export default function AdminContentPage() {
  const [resources, setResources] = useState<ResourceItem[]>(INITIAL_RESOURCES);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [viewingItem, setViewingItem] = useState<ResourceItem | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    program: "Algebra I",
    tutor: "Lin Chen",
    type: "Worksheet" as ResourceItem["type"],
    state: "Published" as ResourceItem["state"],
    instructions: "",
  });

  const filteredResources = useMemo(() => {
    return resources.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (stateFilter !== "all" && item.state !== stateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.program.toLowerCase().includes(q) ||
          item.tutor.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [resources, typeFilter, stateFilter, searchQuery]);

  const pagination = usePagination(filteredResources, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    typeFilter !== "all" ||
    stateFilter !== "all";

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const next: ResourceItem = {
      id: `RES-0${72 + resources.length}`,
      name: form.name.trim(),
      program: form.program.trim() || "Algebra I",
      tutor: form.tutor.trim() || "Academic Tutor",
      type: form.type,
      version: "v1.0",
      state: form.state,
      instructions: form.instructions.trim() || "Curriculum resource material.",
    };
    setResources([next, ...resources]);
    setIsAddOpen(false);
    setForm({
      name: "",
      program: "Algebra I",
      tutor: "Lin Chen",
      type: "Worksheet",
      state: "Published",
      instructions: "",
    });
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Learning content
        </h1>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Resource</span>
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Resources
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {resources.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Published
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {resources.filter((r) => r.state === "Published").length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            In Review / Drafts
          </div>
          <div className="text-2xl font-black text-amber-700 mt-1 font-display">
            {resources.filter((r) => r.state !== "Published").length}
          </div>
        </div>
      </div>

      {/* Full-Width Resource Library Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search title, program, tutor..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setTypeFilter("all");
            setStateFilter("all");
          }}
        >
          <FilterSelect
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "all", label: "All Types" },
              { value: "Worksheet", label: "Worksheet" },
              { value: "Interactive", label: "Interactive" },
              { value: "Quiz", label: "Quiz" },
              { value: "Lesson guide", label: "Lesson guide" },
              { value: "Project", label: "Project" },
            ]}
          />
          <FilterSelect
            label="State"
            value={stateFilter}
            onChange={setStateFilter}
            options={[
              { value: "all", label: "All" },
              { value: "Published", label: "Published" },
              { value: "In review", label: "In review" },
              { value: "Draft", label: "Draft" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Resource
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Program
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Type
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Version
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  State
                </TableHead>
                <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-700">
              {pagination.pageItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-12 text-center text-slate-400"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <BookOpen className="w-7 h-7 text-slate-300" />
                      <span>No resources match your filters.</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/70">
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-[#0B1E2B]">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {item.id} · {item.tutor}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700 font-medium">
                      {item.program}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {item.type}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-500 font-mono">
                      {item.version}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="secondary"
                        className={`border-none font-semibold text-[11px] ${
                          item.state === "Published"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.state === "In review"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.state}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingItem(item)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResources((prev) =>
                              prev.filter((r) => r.id !== item.id),
                            )
                          }
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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

      {/* Preview Modal */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setViewingItem(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-[11px] font-mono text-slate-400">
              {viewingItem.id}
            </div>
            <h3 className="text-lg font-black text-[#0B1E2B] font-display mt-0.5">
              {viewingItem.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {viewingItem.program} · {viewingItem.type} · {viewingItem.version}
            </p>
            <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
              {viewingItem.instructions}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Resource Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                Add Resource
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Resource Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Program
                  </label>
                  <input
                    type="text"
                    value={form.program}
                    onChange={(e) =>
                      setForm({ ...form, program: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Type
                  </label>
                  <FormSelect
                    value={form.type}
                    onChange={(val) =>
                      setForm({ ...form, type: val as ResourceItem["type"] })
                    }
                    options={[
                      { value: "Worksheet", label: "Worksheet" },
                      { value: "Interactive", label: "Interactive" },
                      { value: "Quiz", label: "Quiz" },
                      { value: "Lesson guide", label: "Lesson guide" },
                      { value: "Project", label: "Project" },
                    ]}
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(e) =>
                    setForm({ ...form, instructions: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
