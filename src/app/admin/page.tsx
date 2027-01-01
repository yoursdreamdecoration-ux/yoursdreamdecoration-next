"use client";

import Link from "next/link";
import { Bot, FolderTree, Layers, MessageSquare, Package } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { CATEGORIES, SERVICES } from "@/lib/catalog";
import chatbotMemory from "@/data/chatbot-memory.json";

export default function AdminDashboardPage() {
  const totalSubs = CATEGORIES.reduce((acc, c) => acc + c.subcategories.length, 0);
  const activeSubs = CATEGORIES.reduce(
    (acc, c) => acc + c.subcategories.filter((s) => s.isActive).length,
    0
  );

  const stats = [
    { label: "Total Services", value: SERVICES.length, icon: Package, href: "/admin/services", color: "from-violet-600 to-indigo-600" },
    { label: "Categories", value: CATEGORIES.length, icon: FolderTree, href: "/admin/categories", color: "from-pink-500 to-rose-500" },
    { label: "Active Subcategories", value: `${activeSubs} / ${totalSubs}`, icon: Layers, href: "/admin/categories", color: "from-fuchsia-500 to-purple-600" },
    { label: "AI Bot Intents", value: String(chatbotMemory.core_intents.length), icon: Bot, href: "/admin/chatbot", color: "from-emerald-500 to-teal-500" },
  ];

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Quick overview of YoursDreamDecoration catalog & AI assistant."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <Link
              key={st.label}
              href={st.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span
                className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${st.color} text-white`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <p className="text-2xl font-extrabold text-slate-900">{st.value}</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">{st.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900">Quick Actions</h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <Link href="/admin/services" className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs font-bold text-violet-700 hover:bg-violet-100">
              Manage Services ({SERVICES.length}) →
            </Link>
            <Link href="/admin/categories" className="rounded-xl border border-pink-200 bg-pink-50 px-4 py-3 text-xs font-bold text-pink-700 hover:bg-pink-100">
              Manage Categories ({CATEGORIES.length}) →
            </Link>
            <Link href="/admin/enquiries" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-100">
              View Enquiries →
            </Link>
            <Link href="/admin/chatbot" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
              AI Chatbot Memory →
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-violet-600" />
            <h2 className="text-base font-extrabold text-slate-900">Supabase Status</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            All {SERVICES.length} services, {CATEGORIES.length} categories, and exact
            inclusions are currently loaded from local JSON files and ready to sync
            to Supabase using <code className="rounded bg-slate-100 px-1.5 py-0.5">supabase/schema.sql</code>.
          </p>
        </div>
      </div>
    </AdminShell>
  );
}
