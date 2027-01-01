"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Plus } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import { CATEGORIES, SERVICES, type Category } from "@/lib/catalog";

const DEFAULT_HOME_SECTIONS = [
  { title: "Birthday Decoration", categorySlug: "kids-special", subSlug: "kids-birthday-decoration" },
  { title: "Anniversary Decoration", categorySlug: "couples-special", subSlug: "anniversary-decoration" },
  { title: "Baby Shower & Welcome Baby", categorySlug: "kids-special", subSlug: "baby-shower" },
  { title: "Romantic & Proposal", categorySlug: "couples-special", subSlug: "romantic-decoration" },
  { title: "Car Boot Decoration", categorySlug: "adults-decorations", subSlug: "car-boot-decoration" },
  { title: "Bachelorette Party", categorySlug: "adults-decorations", subSlug: "bachelorette" },
];

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState<Category[]>(() => CATEGORIES);
  const [newCatName, setNewCatName] = useState("");
  const [newSubName, setNewSubName] = useState("");
  const [targetCatSlug, setTargetCatSlug] = useState(CATEGORIES[0]?.slug ?? "kids-special");
  const [homeSections, setHomeSections] = useState(DEFAULT_HOME_SECTIONS);
  const [mappingSaved, setMappingSaved] = useState(false);

  const addCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setCats((prev) => [...prev, { name, slug, isActive: true, subcategories: [] }]);
    setNewCatName("");
  };

  const addSubcategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newSubName.trim();
    if (!name) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setCats((prev) =>
      prev.map((c) =>
        c.slug === targetCatSlug
          ? {
              ...c,
              subcategories: [...c.subcategories, { name, slug, isActive: true }],
            }
          : c
      )
    );
    setNewSubName("");
  };

  const toggleSub = (catSlug: string, subSlug: string) => {
    setCats((prev) =>
      prev.map((c) =>
        c.slug === catSlug
          ? {
              ...c,
              subcategories: c.subcategories.map((s) =>
                s.slug === subSlug ? { ...s, isActive: !s.isActive } : s
              ),
            }
          : c
      )
    );
  };

  return (
    <AdminShell
      title="Categories, Subcategories & Homepage Sections"
      subtitle="Add/toggle categories & subcategories and map which subcategories appear on the landing page."
    >
      {/* Add Category & Subcategory Forms */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <form
          onSubmit={addCategory}
          className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name..."
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add Category
          </button>
        </form>

        <form
          onSubmit={addSubcategory}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <select
            value={targetCatSlug}
            onChange={(e) => setTargetCatSlug(e.target.value)}
            className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-violet-500"
          >
            {cats.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            value={newSubName}
            onChange={(e) => setNewSubName(e.target.value)}
            placeholder="New subcategory..."
            className="min-w-[140px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add Sub
          </button>
        </form>
      </div>

      {/* Homepage Section Mapping */}
      <div className="mb-6 rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900">
            Front Page Sections Mapping
          </h2>
          <div className="flex items-center gap-2">
            {mappingSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> Saved
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setMappingSaved(true);
                setTimeout(() => setMappingSaved(false), 2500);
              }}
              className="rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-700"
            >
              Save Mapping
            </button>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {homeSections.map((sec, idx) => (
            <div key={sec.title} className="rounded-xl bg-slate-50 p-3 text-xs">
              <p className="font-bold text-slate-800">
                Section {idx + 1}: {sec.title}
              </p>
              <select
                value={sec.subSlug}
                onChange={(e) =>
                  setHomeSections((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, subSlug: e.target.value } : item
                    )
                  )
                }
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 outline-none focus:border-violet-500"
              >
                {cats.flatMap((c) =>
                  c.subcategories.map((s) => (
                    <option key={`${c.slug}-${s.slug}`} value={s.slug}>
                      {c.name} → {s.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid items-start gap-5 md:grid-cols-2">
        {cats.map((cat) => (
          <div
            key={cat.slug}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                {cat.name}
              </h2>
              <Link
                href={`/decorations/${cat.slug}`}
                className="text-xs font-bold text-violet-600 hover:underline"
              >
                View Page →
              </Link>
            </div>
            <div className="space-y-1.5">
              {cat.subcategories.map((sub) => {
                const count = SERVICES.filter(
                  (s) => s.subcategorySlug === sub.slug
                ).length;
                return (
                  <div
                    key={sub.slug}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <Link
                      href={`/decorations/${cat.slug}/${sub.slug}`}
                      className="font-semibold text-slate-800 hover:text-violet-600"
                    >
                      {sub.name}
                    </Link>
                    <div className="flex items-center gap-2">
                      <span className="whitespace-nowrap font-bold text-violet-600">
                        {count} {count === 1 ? "item" : "items"}
                      </span>
                      <button
                        onClick={() => toggleSub(cat.slug, sub.slug)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                          sub.isActive
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            : "bg-slate-200 text-slate-500 hover:bg-slate-300"
                        }`}
                      >
                        {sub.isActive ? "Active" : "Inactive"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
