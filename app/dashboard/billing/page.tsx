"use client";

import React, { useState } from "react";
import { useMyEnrollmentsQuery } from "@/hooks/api";
import { BillingHeader } from "./(components)/BillingHeader";
import {
  BillingInvoicesTable,
  type ExtendedBillingItem,
} from "./(components)/BillingInvoicesTable";

export default function BillingPage() {
  const { data: enrollments, isLoading } = useMyEnrollmentsQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const list: ExtendedBillingItem[] = enrollments ?? [];

  const filtered = list.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const inv = (item.invoiceNumber || item._id || "").toLowerCase();
    return (
      inv.includes(q) ||
      (item.programTitle || "").toLowerCase().includes(q) ||
      (item.paymentMethod || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-12 font-sans">
      <BillingHeader />

      <BillingInvoicesTable
        items={filtered}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />
    </div>
  );
}
