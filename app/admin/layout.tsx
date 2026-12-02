import React from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminRoleGuard } from "@/components/admin/AdminRoleGuard";

export const metadata = {
  title: "Administration | Technoverse Myanmar",
  description: "Administrator Workspace for Technoverse Myanmar",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F4F6F5] flex flex-col lg:flex-row font-sans text-slate-800">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <AdminRoleGuard>{children}</AdminRoleGuard>
        </main>
      </div>
    </div>
  );
}
