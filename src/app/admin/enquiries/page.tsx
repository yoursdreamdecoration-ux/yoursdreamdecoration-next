"use client";

import { MessageSquare } from "lucide-react";
import AdminShell from "@/components/AdminShell";

export default function AdminEnquiriesPage() {
  return (
    <AdminShell
      title="Booking Enquiries"
      subtitle="Customer enquiries submitted via the website will appear here once Supabase is connected."
    >
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
        <MessageSquare className="mx-auto h-10 w-10 text-violet-400" />
        <p className="mt-3 text-sm font-bold text-slate-800">
          No enquiries yet
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Connect Supabase in <code>.env.local</code> to store and manage live
          customer booking enquiries.
        </p>
      </div>
    </AdminShell>
  );
}
