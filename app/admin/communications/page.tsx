"use client";

import React, { useMemo, useState } from "react";
import { Plus, X, Eye, Send, CheckCircle2 } from "lucide-react";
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

interface DeliveryMessage {
  id: string;
  subject: string;
  recipient: string;
  channel: "In-app" | "Email" | "SMS";
  sentAt: string;
  status: "Delivered" | "Bounced" | "Scheduled";
  body: string;
}

const INITIAL_MESSAGES: DeliveryMessage[] = [
  {
    id: "MSG-091",
    subject: "Emma's lesson notes",
    recipient: "May Thant · Sent by Lin Chen",
    channel: "In-app",
    sentAt: "Nov 5 · 2:45 PM",
    status: "Delivered",
    body: "Emma completed Practice 03 on linear equations with strong accuracy.",
  },
  {
    id: "MSG-090",
    subject: "November invoice reminder",
    recipient: "Anita Patel · INV-26013",
    channel: "Email",
    sentAt: "Nov 4 · 9:00 AM",
    status: "Bounced",
    body: "Friendly reminder that your November tuition invoice is ready for review.",
  },
  {
    id: "MSG-089",
    subject: "Weekly learning update",
    recipient: "24 authorized guardians",
    channel: "Email",
    sentAt: "Nov 3 · 10:00 AM",
    status: "Delivered",
    body: "Weekly summary of upcoming lessons, practice materials, and tutor office hours.",
  },
];

export default function AdminCommunicationsPage() {
  const [messages, setMessages] = useState<DeliveryMessage[]>(INITIAL_MESSAGES);
  const [searchQuery, setSearchQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewingMsg, setViewingMsg] = useState<DeliveryMessage | null>(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [composeForm, setComposeForm] = useState({
    subject: "",
    recipient: "",
    channel: "Email" as DeliveryMessage["channel"],
    body: "",
  });

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      if (channelFilter !== "all" && m.channel !== channelFilter) return false;
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.subject.toLowerCase().includes(q) ||
          m.recipient.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [messages, channelFilter, statusFilter, searchQuery]);

  const pagination = usePagination(filteredMessages, 50);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    channelFilter !== "all" ||
    statusFilter !== "all";

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeForm.subject.trim() || !composeForm.recipient.trim()) return;
    const next: DeliveryMessage = {
      id: `MSG-0${92 + messages.length}`,
      subject: composeForm.subject.trim(),
      recipient: composeForm.recipient.trim(),
      channel: composeForm.channel,
      sentAt: "Just now",
      status: "Delivered",
      body: composeForm.body.trim() || "Message dispatched.",
    };
    setMessages([next, ...messages]);
    setIsComposeOpen(false);
    setComposeForm({ subject: "", recipient: "", channel: "Email", body: "" });
    setNotice("Message sent and recorded in delivery history.");
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0B1E2B] text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Clean Single-Line Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1E2B] font-display">
          Communications
        </h1>
        <button
          type="button"
          onClick={() => setIsComposeOpen(true)}
          className="px-4 py-2.5 bg-[#0A5C4C] hover:bg-[#08483B] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Message</span>
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Messages
          </div>
          <div className="text-2xl font-black text-[#0B1E2B] mt-1 font-display">
            {messages.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Delivered
          </div>
          <div className="text-2xl font-black text-[#0A5C4C] mt-1 font-display">
            {messages.filter((m) => m.status === "Delivered").length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Delivery Exceptions
          </div>
          <div className="text-2xl font-black text-rose-700 mt-1 font-display">
            {messages.filter((m) => m.status === "Bounced").length}
          </div>
        </div>
      </div>

      {/* Full-Width Delivery History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <TableToolbar
          search={
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search subject or recipient..."
            />
          }
          showReset={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setChannelFilter("all");
            setStatusFilter("all");
          }}
        >
          <FilterSelect
            label="Channel"
            value={channelFilter}
            onChange={setChannelFilter}
            options={[
              { value: "all", label: "All Channels" },
              { value: "Email", label: "Email" },
              { value: "In-app", label: "In-app" },
              { value: "SMS", label: "SMS" },
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "All" },
              { value: "Delivered", label: "Delivered" },
              { value: "Bounced", label: "Bounced" },
              { value: "Scheduled", label: "Scheduled" },
            ]}
          />
        </TableToolbar>

        <div className="overflow-x-auto">
          <Table className="w-full text-left text-xs">
            <TableHeader className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono border-b border-slate-200/80">
              <TableRow>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Message
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Recipient
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Channel
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Sent At
                </TableHead>
                <TableHead className="py-3.5 px-4 font-bold text-slate-500">
                  Status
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
                    className="py-10 text-center text-slate-400"
                  >
                    No messages match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                pagination.pageItems.map((m) => (
                  <TableRow key={m.id} className="hover:bg-slate-50/80">
                    <TableCell className="py-3.5 px-4">
                      <div className="font-bold text-[#0B1E2B]">
                        {m.subject}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {m.id}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-700">
                      {m.recipient}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 font-medium text-slate-700">
                      {m.channel}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-slate-600">
                      {m.sentAt}
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge
                        variant="secondary"
                        className={`border-none font-semibold text-[11px] ${
                          m.status === "Delivered"
                            ? "bg-emerald-100 text-emerald-800"
                            : m.status === "Bounced"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {m.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setViewingMsg(m)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                        title="View Message"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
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

      {/* View Modal */}
      {viewingMsg && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setViewingMsg(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-[11px] font-mono text-slate-400">
              {viewingMsg.id} · {viewingMsg.channel}
            </div>
            <h3 className="text-lg font-black text-[#0B1E2B] font-display mt-0.5">
              {viewingMsg.subject}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              To: {viewingMsg.recipient}
            </p>
            <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mt-4 leading-relaxed">
              {viewingMsg.body}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingMsg(null)}
                className="px-4 py-2 bg-[#0A5C4C] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compose Modal */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-black text-[#0B1E2B] font-display">
                New Message
              </h3>
              <button
                type="button"
                onClick={() => setIsComposeOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSend} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Recipient *
                </label>
                <input
                  type="text"
                  required
                  value={composeForm.recipient}
                  onChange={(e) =>
                    setComposeForm({
                      ...composeForm,
                      recipient: e.target.value,
                    })
                  }
                  placeholder="e.g. All Guardians or May Thant"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={composeForm.subject}
                    onChange={(e) =>
                      setComposeForm({
                        ...composeForm,
                        subject: e.target.value,
                      })
                    }
                    placeholder="Subject line"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Channel
                  </label>
                  <FormSelect
                    value={composeForm.channel}
                    onChange={(val) =>
                      setComposeForm({
                        ...composeForm,
                        channel: val as DeliveryMessage["channel"],
                      })
                    }
                    options={[
                      { value: "Email", label: "Email" },
                      { value: "In-app", label: "In-app" },
                      { value: "SMS", label: "SMS" },
                    ]}
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Message
                </label>
                <textarea
                  rows={4}
                  value={composeForm.body}
                  onChange={(e) =>
                    setComposeForm({ ...composeForm, body: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0A5C4C] text-white rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
