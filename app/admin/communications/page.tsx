"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { usePagination } from "@/hooks/usePagination";
import {
  COMMUNICATION_EMPTY_COPY,
  createDefaultComposeForm,
  INITIAL_COMMUNICATION_MESSAGES,
  type ComposeMessageFormState,
  type DeliveryMessage,
} from "@/constants/admin/communications";
import { CommunicationsHeader } from "./(components)/Header";
import { CommunicationsSummaryStats } from "./(components)/SummaryStats";
import { CommunicationsTable } from "./(components)/CommunicationsTable";
import {
  ComposeMessageModal,
  ViewMessageModal,
} from "./(components)/CommunicationModals";

export default function AdminCommunicationsPage() {
  const [messages, setMessages] = useState<DeliveryMessage[]>(
    INITIAL_COMMUNICATION_MESSAGES
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewingMsg, setViewingMsg] = useState<DeliveryMessage | null>(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [composeForm, setComposeForm] = useState<ComposeMessageFormState>(
    createDefaultComposeForm
  );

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
    setComposeForm(createDefaultComposeForm());
    setNotice(COMMUNICATION_EMPTY_COPY.sentNotice);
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

      <CommunicationsHeader onComposeClick={() => setIsComposeOpen(true)} />

      <CommunicationsSummaryStats
        totalCount={messages.length}
        deliveredCount={messages.filter((m) => m.status === "Delivered").length}
        bouncedCount={messages.filter((m) => m.status === "Bounced").length}
      />

      <CommunicationsTable
        items={pagination.pageItems}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        channelFilter={channelFilter}
        onChannelFilterChange={setChannelFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearchQuery("");
          setChannelFilter("all");
          setStatusFilter("all");
        }}
        onViewMessage={setViewingMsg}
        page={pagination.page}
        pageSize={pagination.pageSize}
        total={pagination.total}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />

      <ViewMessageModal
        message={viewingMsg}
        onClose={() => setViewingMsg(null)}
      />

      <ComposeMessageModal
        isOpen={isComposeOpen}
        form={composeForm}
        onChange={setComposeForm}
        onClose={() => setIsComposeOpen(false)}
        onSubmit={handleSend}
      />
    </div>
  );
}
