"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { LayoutGrid, Search, X } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { pickLocaleName } from "@/lib/format";
import type { CategoryItem } from "@/types/api";

export function CategoryPickerModal({
  open,
  categories,
  selectedId,
  onSelect,
  onClose,
}: {
  open: boolean;
  categories: CategoryItem[];
  selectedId: string;
  onSelect: (categoryId: string) => void;
  onClose: () => void;
}) {
  const locale = useLocale();
  const isBn = locale === "bn";
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) => {
      const childText = (cat.children ?? [])
        .map((c) => `${c.name_en} ${c.name_bn}`)
        .join(" ")
        .toLowerCase();
      return (
        cat.name_en.toLowerCase().includes(q) ||
        cat.name_bn.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        childText.includes(q)
      );
    });
  }, [categories, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "ক্যাটাগরি নির্বাচন করুন" : "Select category"}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {isBn ? "ক্যাটাগরি নির্বাচন করুন" : "Select category"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? "বন্ধ করুন" : "Close"}
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search bar + count */}
        <div className="flex flex-wrap items-center gap-3 px-6 pb-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isBn ? "ক্যাটাগরি খুঁজুন..." : "Search category..."}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <span className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? `${filtered.length}টি ক্যাটাগরি` : `${filtered.length} categories`}
          </span>
        </div>

        {/* Scrollable 3-column card grid */}
        <div className="overflow-y-auto px-6 pb-6">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {!query.trim() && (
              <button
                type="button"
                onClick={() => {
                  onSelect("");
                  onClose();
                }}
                className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                  selectedId === ""
                    ? "border-emerald-500 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40"
                    : "border-slate-200/80 bg-white hover:border-emerald-400 hover:bg-emerald-50/35 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-emerald-500 dark:text-emerald-400">
                  <LayoutGrid className="h-7 w-7 stroke-[1.6]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {isBn ? "সব ক্যাটাগরি" : "All Categories"}
                  </div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {isBn ? "পুরো মার্কেটপ্লেস দেখুন" : "Browse the entire marketplace"}
                  </div>
                </div>
              </button>
            )}

            {filtered.map((cat) => {
              const isSelected = selectedId === cat.id;
              const subtitle =
                cat.children && cat.children.length > 0
                  ? cat.children.map((c) => pickLocaleName(c, locale)).join(", ")
                  : isBn
                    ? "এই ক্যাটাগরির বিজ্ঞাপন দেখুন"
                    : "Browse ads in this category";
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelect(cat.id);
                    onClose();
                  }}
                  className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40"
                      : "border-slate-200/80 bg-white hover:border-emerald-400 hover:bg-emerald-50/35 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600"
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-emerald-500 dark:text-emerald-400">
                    <CategoryIcon name={cat.icon} className="h-7 w-7 stroke-[1.6]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {pickLocaleName(cat, locale)}
                    </div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              {isBn ? "কোনো ক্যাটাগরি পাওয়া যায়নি।" : "No matching categories found."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
