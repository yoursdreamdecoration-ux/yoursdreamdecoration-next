"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import Pagination from "@/components/Pagination";
import { CATEGORIES, SERVICES, type ServiceItem } from "@/lib/catalog";

type EditableService = ServiceItem;

export default function AdminServicesPage() {
  const [items, setItems] = useState<EditableService[]>(() => SERVICES);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 25;
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    categorySlug: "kids-special",
    subcategorySlug: "kids-birthday-decoration",
    price: "1999",
    oldPrice: "2999",
    img: "/uploads/services/barbie_disco.png",
    inclusions: "100+ Balloons\nHappy Birthday Banner\nFree Delivery & Setup",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        s.subcategorySlug.toLowerCase().includes(q)
    );
  }, [items, query]);

  const openAdd = () => {
    setEditingSlug(null);
    setForm({
      title: "",
      categorySlug: "kids-special",
      subcategorySlug: "kids-birthday-decoration",
      price: "",
      oldPrice: "",
      img: "",
      inclusions: "",
    });
    setModalOpen(true);
  };

  const openEdit = (svc: EditableService) => {
    setEditingSlug(svc.slug);
    setForm({
      title: svc.title,
      categorySlug: svc.categorySlug,
      subcategorySlug: svc.subcategorySlug,
      price: String(svc.price),
      oldPrice: String(svc.oldPrice),
      img: svc.img,
      inclusions: svc.inclusions.join("\n"),
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cat = CATEGORIES.find((c) => c.slug === form.categorySlug);
    const parsedInclusions = form.inclusions
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (editingSlug) {
      setItems((prev) =>
        prev.map((it) =>
          it.slug === editingSlug
            ? {
                ...it,
                title: form.title,
                categorySlug: form.categorySlug,
                categoryName: cat?.name ?? it.categoryName,
                subcategorySlug: form.subcategorySlug,
                price: Number(form.price) || it.price,
                oldPrice: Number(form.oldPrice) || it.oldPrice,
                img: form.img,
                inclusions: parsedInclusions,
              }
            : it
        )
      );
    } else {
      const slug = `${form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
      setItems((prev) => [
        {
          slug,
          title: form.title,
          categorySlug: form.categorySlug,
          categoryName: cat?.name ?? "Kid's Special",
          subcategorySlug: form.subcategorySlug,
          price: Number(form.price) || 1999,
          oldPrice: Number(form.oldPrice) || 2999,
          img: form.img || "/uploads/services/barbie_disco.png",
          shortDesc: `Premium ${form.title} package by YoursDreamDecoration.`,
          inclusions: parsedInclusions,
        },
        ...prev,
      ]);
    }
    setModalOpen(false);
  };

  const handleDelete = (slug: string) => {
    setItems((prev) => prev.filter((it) => it.slug !== slug));
  };

  const activeCategory = CATEGORIES.find((c) => c.slug === form.categorySlug);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const paged = filtered.slice(startIdx, startIdx + perPage);
  const rangeStart = filtered.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + perPage, filtered.length);

  return (
    <AdminShell
      title={`Services (${items.length})`}
      subtitle="Add, edit, delete, and search all packages, pricing, and inclusions."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-[240px] max-w-md flex-1 items-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
          <Search className="mr-2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search service, category, or subcategory..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">
            Showing {rangeStart}–{rangeEnd} of {filtered.length}
          </span>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2 text-xs font-bold text-white shadow hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> Add Service
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category / Subcategory</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Inclusions</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paged.map((svc) => (
              <tr key={svc.slug} className="hover:bg-slate-50">
                <td className="px-4 py-2.5">
                  <img
                    src={svc.img}
                    alt={svc.title}
                    loading="lazy"
                    className="h-11 w-11 rounded-lg bg-slate-100 object-cover"
                  />
                </td>
                <td className="px-4 py-2.5 font-bold text-slate-900">
                  {svc.title}
                </td>
                <td className="px-4 py-2.5 text-slate-600">
                  <span className="font-semibold">{svc.categoryName}</span>
                  <span className="block text-[11px] text-slate-400">
                    {svc.subcategorySlug}
                  </span>
                </td>
                <td className="px-4 py-2.5 whitespace-nowrap">
                  <span className="font-extrabold text-violet-600">
                    ₹{svc.price.toLocaleString("en-IN")}
                  </span>
                  <span className="ml-1.5 text-[11px] text-slate-400 line-through">
                    ₹{svc.oldPrice.toLocaleString("en-IN")}
                  </span>
                </td>
                <td className="px-4 py-2.5 whitespace-nowrap">
                  <span className="whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                    {svc.inclusions.length} {svc.inclusions.length === 1 ? "item" : "items"}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(svc)}
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(svc.slug)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                    <Link
                      href={`/service/${svc.slug}`}
                      className="font-bold text-slate-500 hover:text-violet-600"
                    >
                      View
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="service-modal-title" className="text-lg font-extrabold text-slate-900">
                {editingSlug ? "Edit Service" : "Add New Service"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Royal Gold Birthday Arch"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Category</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) =>
                      setForm({ ...form, categorySlug: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Subcategory</label>
                  <select
                    value={form.subcategorySlug}
                    onChange={(e) =>
                      setForm({ ...form, subcategorySlug: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
                  >
                    {(activeCategory?.subcategories ?? []).map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Sale Price (₹)</label>
                  <input
                    required
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Base Price (₹)</label>
                  <input
                    required
                    type="number"
                    value={form.oldPrice}
                    onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Image URL / Path</label>
                <input
                  value={form.img}
                  onChange={(e) => setForm({ ...form, img: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Inclusions (one per line)
                </label>
                <textarea
                  rows={4}
                  value={form.inclusions}
                  onChange={(e) =>
                    setForm({ ...form, inclusions: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2 font-bold text-white"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
