"use client";

import React, { useState } from "react";
import { Search, Plus, Eye, X, Trash2 } from "lucide-react";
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

interface ConsultationInquiry {
  id: string;
  name: string;
  grade: string;
  subject: string;
  language: string;
  stage: "New" | "Booked" | "Completed";
  due: string;
  notes: string;
}

const INITIAL_INQUIRIES: ConsultationInquiry[] = [
  {
    id: "INQ-1042",
    name: "Aye Aye Win",
    grade: "Grade 7",
    subject: "Mathematics",
    language: "Burmese",
    stage: "New",
    due: "Today · 2:00 PM",
    notes: "Build confidence with fractions before pre-algebra.",
  },
  {
    id: "INQ-1041",
    name: "Sarah Martinez",
    grade: "Grade 10",
    subject: "SAT Planning",
    language: "English",
    stage: "Booked",
    due: "Nov 6 · 11:00 AM ET",
    notes: "Grade 10 SAT Math & Reading planning for Spring session.",
  },
];

export default function AdminConsultationsPage() {
  const [inquiries, setInquiries] =
    useState<ConsultationInquiry[]>(INITIAL_INQUIRIES);
  const [selectedStage, setSelectedStage] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingItem, setViewingItem] = useState<ConsultationInquiry | null>(
    null,
  );
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    name: "",
    grade: "Grade 8",
    subject: "Mathematics",
    language: "English",
    notes: "",
  });

  const filtered = inquiries.filter((item) => {
    if (selectedStage !== "all" && item.stage.toLowerCase() !== selectedStage) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pagination = usePagination(filtered, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || selectedStage !== "all";

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.name.trim()) return;
    const next: ConsultationInquiry = {
      id: `INQ-${1043 + inquiries.length}`,
      name: newForm.name.trim(),
      grade: newForm.grade,
      subject: newForm.subject,
      language: newForm.language,
      stage: "New",
      due: "Pending schedule",
      notes: newForm.notes,
    };
    setInquiries([next, ...inquiries]);
    setIsAddOpen(false);
    setNewForm({
      name: "",
      grade: "Grade 8",
      subject: "Mathematics",
      language: "English",
      notes: "",
    });
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] tracking-tight font-display">
          Consultations
        </h1>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Inquiry</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search family, ID, subject..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setSelectedStage("all");
          }}
        >
          <FilterSelect
            label="Stage"
            value={selectedStage}
            onChange={setSelectedStage}
            options={[
              { value: "all", label: "All" },
              { value: "new", label: "New" },
              { value: "booked", label: "Booked" },
              { value: "completed", label: "Completed" },
            ]}
          />
        </TableToolbar>

        <Table className="w-full text-left">
          <TableHeader>
            <TableRow className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                Family
              </TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                Subject &amp; Grade
              </TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                Schedule
              </TableHead>
              <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                Stage
              </TableHead>
              <TableHead className="py-3.5 px-4 text-right font-bold text-slate-500">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-700 text-xs">
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-10 text-center text-slate-400"
                >
                  No consultation inquiries found.
                </TableCell>
              </TableRow>
            ) : (
              pagination.pageItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50/60">
                  <TableCell className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {item.id}
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-700">
                    {item.subject} · {item.grade} ({item.language})
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-slate-600">
                    {item.due}
                  </TableCell>
                  <TableCell className="py-3.5 px-4">
                    <Badge
                      variant="outline"
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        item.stage === "Booked"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : item.stage === "Completed"
                            ? "bg-slate-100 text-slate-700 border-slate-200"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                      }`}
                    >
                      {item.stage}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingItem(item)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setInquiries((prev) =>
                            prev.filter((i) => i.id !== item.id),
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

        <TablePagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      {/* View Detail Modal */}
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
            <h3 className="text-lg font-black text-[#0B1E2B] font-display">
              {viewingItem.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {viewingItem.id} · {viewingItem.grade} · {viewingItem.subject}
            </p>
            <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mt-4 leading-relaxed">
              {viewingItem.notes || "No additional notes."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              {viewingItem.stage === "New" && (
                <button
                  type="button"
                  onClick={() => {
                    setInquiries((prev) =>
                      prev.map((i) =>
                        i.id === viewingItem.id ? { ...i, stage: "Booked" } : i,
                      ),
                    );
                    setViewingItem(null);
                  }}
                  className="px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Mark as Booked
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                Add Inquiry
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
                  Family / Parent Name *
                </label>
                <input
                  type="text"
                  required
                  value={newForm.name}
                  onChange={(e) =>
                    setNewForm({ ...newForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Grade
                  </label>
                  <input
                    type="text"
                    value={newForm.grade}
                    onChange={(e) =>
                      setNewForm({ ...newForm, grade: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={newForm.subject}
                    onChange={(e) =>
                      setNewForm({ ...newForm, subject: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={newForm.notes}
                  onChange={(e) =>
                    setNewForm({ ...newForm, notes: e.target.value })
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
