"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, LayoutGrid, MapPin, Search } from "lucide-react";
import { CategoryPickerModal } from "@/components/home/CategoryPickerModal";
import {
  LocationPickerModal,
  type SelectedLocationPayload,
} from "@/components/layout/LocationPickerModal";
import { Link, useRouter } from "@/i18n/routing";
import { pickLocaleName } from "@/lib/format";
import { useLocationStore } from "@/store/useLocationStore";
import type { CategoryItem } from "@/types/api";

export function HeroSearch({ categories }: { categories: CategoryItem[] }) {
  const locale = useLocale();
  const isBn = locale === "bn";
  const t = useTranslations("nav");
  const th = useTranslations("hero");
  const router = useRouter();
  const { division, district, area } = useLocationStore();

  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [catPickerOpen, setCatPickerOpen] = useState(false);
  const [locPickerOpen, setLocPickerOpen] = useState(false);

  const selectedCategory = categories.find((c) => c.id === categoryId) ?? null;
  const locationLabel = area
    ? pickLocaleName(area, locale)
    : district
      ? pickLocaleName(district, locale)
      : division
        ? pickLocaleName(division, locale)
        : isBn
          ? "সারা বাংলাদেশ"
          : "All Bangladesh";

  function buildSearchUrl(locOverride?: SelectedLocationPayload | null) {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (categoryId) params.set("category_id", categoryId);
    const activeDiv = locOverride !== undefined ? locOverride?.division : division;
    const activeDist = locOverride !== undefined ? locOverride?.district : district;
    if (activeDiv) params.set("division_id", activeDiv.id);
    if (activeDist) params.set("district_id", activeDist.id);
    params.set("mode", "hybrid");
    return `/search?${params.toString()}`;
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(buildSearchUrl());
  }

  return (
    <div className="mt-8">
      <form
        onSubmit={submit}
        className="mx-auto flex max-w-4xl flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_8px_32px_rgba(15,23,42,0.06)] lg:flex-row lg:items-center lg:gap-0 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* 1. Location Selector: All Bangladesh */}
        <button
          type="button"
          onClick={() => setLocPickerOpen(true)}
          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-slate-50 lg:w-48 lg:shrink-0 dark:hover:bg-slate-800/70"
        >
          <span className="flex min-w-0 items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate font-medium text-slate-700 dark:text-slate-200">
              {locationLabel}
            </span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        <span className="hidden h-7 w-px bg-slate-200 lg:block dark:bg-slate-700" aria-hidden />

        {/* 2. Category Selector: Select Category */}
        <button
          type="button"
          onClick={() => setCatPickerOpen(true)}
          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-slate-50 lg:w-52 lg:shrink-0 dark:hover:bg-slate-800/70"
        >
          <span className="flex min-w-0 items-center gap-2">
            <LayoutGrid className="h-4 w-4 shrink-0 text-slate-400" />
            <span
              className={`truncate ${
                selectedCategory
                  ? "font-semibold text-slate-900 dark:text-white"
                  : "font-medium text-slate-600 dark:text-slate-300"
              }`}
            >
              {selectedCategory
                ? pickLocaleName(selectedCategory, locale)
                : isBn
                  ? "ক্যাটাগরি নির্বাচন"
                  : "Select category"}
            </span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        <span className="hidden h-7 w-px bg-slate-200 lg:block dark:bg-slate-700" aria-hidden />

        {/* 3. Search Input */}
        <div className="flex flex-1 items-center gap-2 px-3 py-1.5 lg:py-0">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={
              isBn
                ? "মোবাইল, ল্যাপটপ, গাড়ি অথবা পণ্য খুঁজুন..."
                : "Type product, brand, or service..."
            }
            className="w-full bg-transparent py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
        </div>

        <span className="hidden h-7 w-px bg-slate-200 lg:mr-2 lg:block dark:bg-slate-700" aria-hidden />

        {/* 4. Search Button */}
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.985]"
        >
          <Search className="h-4 w-4" />
          <span>{t("search")}</span>
        </button>
      </form>

      {categories.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">{th("popular")}</span>
          {categories.slice(0, 5).map((cat) => (
            <Link
              key={cat.id}
              href={`/search?category_id=${cat.id}`}
              className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-emerald-500"
            >
              {pickLocaleName(cat, locale)}
            </Link>
          ))}
        </div>
      )}

      <LocationPickerModal
        open={locPickerOpen}
        onClose={() => setLocPickerOpen(false)}
        onPicked={(loc) => router.push(buildSearchUrl(loc))}
      />

      <CategoryPickerModal
        open={catPickerOpen}
        categories={categories}
        selectedId={categoryId}
        onSelect={setCategoryId}
        onClose={() => setCatPickerOpen(false)}
      />
    </div>
  );
}
