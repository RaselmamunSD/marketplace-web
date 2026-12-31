"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, MapPin, Navigation, Search, SlidersHorizontal, X } from "lucide-react";
import { ListingCard } from "@/components/listings/ListingCard";
import { useRouter } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { pickLocaleName } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import type { CategoryItem, ListingItem } from "@/types/api";

export function SearchPageClient() {
  const locale = useLocale();
  const t = useTranslations("search");
  const tc = useTranslations("common");
  const router = useRouter();
  const sp = useSearchParams();
  const { user } = useAuthStore();

  const [q, setQ] = useState(sp.get("q") || "");
  const [categoryId, setCategoryId] = useState(sp.get("category_id") || "");
  const [condition, setCondition] = useState(sp.get("condition") || "");
  const [minPrice, setMinPrice] = useState(sp.get("min_price") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("max_price") || "");
  const [deliveryOnly, setDeliveryOnly] = useState(sp.get("delivery") === "true");
  const [sort, setSort] = useState(sp.get("sort") || "relevance");
  const [page, setPage] = useState(Number(sp.get("page") || 1));
  const [radiusKm, setRadiusKm] = useState(sp.get("radius_km") || "10");
  const [lat, setLat] = useState(sp.get("lat") || "");
  const [lon, setLon] = useState(sp.get("lon") || "");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setQ(sp.get("q") || "");
    setCategoryId(sp.get("category_id") || "");
    setCondition(sp.get("condition") || "");
    setMinPrice(sp.get("min_price") || "");
    setMaxPrice(sp.get("max_price") || "");
    setDeliveryOnly(sp.get("delivery") === "true");
    setSort(sp.get("sort") || "relevance");
    setPage(Number(sp.get("page") || 1));
  }, [sp]);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiRequest<CategoryItem[]>("/categories"),
  });

  const apiParams = new URLSearchParams();
  if (q.trim()) apiParams.set("q", q.trim());
  apiParams.set("lang", locale === "bn" ? "bn" : "en");
  if (categoryId) apiParams.set("category_id", categoryId);
  if (sp.get("division_id")) apiParams.set("division_id", sp.get("division_id")!);
  if (sp.get("district_id")) apiParams.set("district_id", sp.get("district_id")!);
  if (condition) apiParams.set("condition", condition);
  if (minPrice) apiParams.set("min_price", minPrice);
  if (maxPrice) apiParams.set("max_price", maxPrice);
  if (deliveryOnly) apiParams.set("delivery", "true");
  if (lat && lon) {
    apiParams.set("lat", lat);
    apiParams.set("lon", lon);
    apiParams.set("radius_km", radiusKm);
  }
  apiParams.set("sort", sort);
  apiParams.set("page", String(page));
  apiParams.set("limit", "16");

  const searchQuery = useQuery({
    queryKey: ["search", apiParams.toString()],
    queryFn: () => apiRequest<ListingItem[]>(`/search?${apiParams.toString()}`),
  });

  function pushParams(overrides: Record<string, string | null> = {}) {
    const next = new URLSearchParams(apiParams.toString());
    next.delete("lang");
    next.delete("limit");
    Object.entries(overrides).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    router.push(`/search?${next.toString()}`);
    setShowMobileFilters(false);
  }

  function clearAll() {
    setQ("");
    setCategoryId("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    setDeliveryOnly(false);
    setLat("");
    setLon("");
    setSort("relevance");
    setPage(1);
    router.push("/search");
  }

  function handleNearMe() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const nextLat = pos.coords.latitude.toFixed(4);
      const nextLon = pos.coords.longitude.toFixed(4);
      setLat(nextLat);
      setLon(nextLon);
      setSort("nearest");
      pushParams({ lat: nextLat, lon: nextLon, radius_km: radiusKm, sort: "nearest", page: "1" });
    });
  }

  async function handleSaveSearch() {
    if (!user) {
      router.push("/login");
      return;
    }
    const label = q.trim() || (categoryId ? "Category Alert" : "All Marketplace");
    await apiRequest("/search/saved", {
      method: "POST",
      auth: true,
      body: JSON.stringify({
        label,
        query_params: Object.fromEntries(apiParams.entries()),
      }),
    });
    setSavedNotice(t("searchSaved"));
    setTimeout(() => setSavedNotice(null), 3000);
  }

  const items = searchQuery.data?.data ?? [];
  const total = searchQuery.data?.meta?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 16));
  const categories = categoriesQuery.data?.data ?? [];

  const filterForm = (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          {t("category")}
        </label>
        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            pushParams({ category_id: e.target.value || null, page: "1" });
          }}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">{t("allCategories")}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {pickLocaleName(cat, locale)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          {t("condition")}
        </label>
        <select
          value={condition}
          onChange={(e) => {
            setCondition(e.target.value);
            pushParams({ condition: e.target.value || null, page: "1" });
          }}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">{t("allConditions")}</option>
          <option value="new">{t("conditionNew")}</option>
          <option value="used">{t("conditionUsed")}</option>
          <option value="refurbished">{t("conditionRefurbished")}</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          {t("priceRange")}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t("minPrice")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t("maxPrice")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={deliveryOnly}
          onChange={(e) => setDeliveryOnly(e.target.checked)}
          className="h-4 w-4 accent-emerald-600"
        />
        {t("deliveryOnly")}
      </label>

      <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={handleNearMe}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <Navigation className="h-3.5 w-3.5" />
          {t("nearMe")}
        </button>
        {lat && lon && (
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-emerald-600" />
              {t("radiusKm")}
            </span>
            <input
              type="number"
              min={1}
              max={200}
              value={radiusKm}
              onChange={(e) => setRadiusKm(e.target.value)}
              className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-right dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => pushParams({ page: "1" })}
          className="btn-primary flex-1 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          {t("applyFilters")}
        </button>
        <button
          type="button"
          onClick={clearAll}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          {t("clearFilters")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {total} {t("results")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveSearch}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
          >
            <Bookmark className="h-3.5 w-3.5" />
            {t("saveSearch")}
          </button>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              pushParams({ sort: e.target.value, page: "1" });
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="relevance">{t("sortRelevance")}</option>
            <option value="newest">{t("sortNewest")}</option>
            <option value="oldest">{t("sortOldest")}</option>
            <option value="price_asc">{t("sortPriceAsc")}</option>
            <option value="price_desc">{t("sortPriceDesc")}</option>
            <option value="nearest">{t("sortNearest")}</option>
            <option value="views">{t("sortViews")}</option>
          </select>

          <button
            type="button"
            onClick={() => setShowMobileFilters(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold lg:hidden dark:border-slate-700 dark:bg-slate-900"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t("filters")}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {savedNotice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="surface-card sticky top-20 rounded-2xl p-5">
            <div className="mb-4 flex items-center gap-2 font-bold">
              <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
              {t("filters")}
            </div>
            {filterForm}
          </div>
        </aside>

        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pushParams({ q: q.trim() || null, page: "1" });
            }}
            className="mb-5 flex gap-2"
          >
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={locale === "bn" ? "কীওয়ার্ড লিখুন (যেমন: ফোন, আইফোন)..." : "Type keyword (e.g. phone, laptop)..."}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
            <button type="submit" className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 text-sm font-semibold">
              <Search className="h-4 w-4" />
            </button>
          </form>

          {searchQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="surface-card h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : searchQuery.isError ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <p className="text-sm text-red-600 dark:text-red-400">{t("loadError")}</p>
              <button
                type="button"
                onClick={() => searchQuery.refetch()}
                className="btn-primary mt-4 rounded-xl px-4 py-2 text-sm font-semibold"
              >
                {tc("retry")}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center">
              <h3 className="text-lg font-semibold">{t("noResults")}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("tryAdjust")}</p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                {t("clearFilters")}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {items.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => pushParams({ page: String(page - 1) })}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-40 dark:border-slate-700"
                  >
                    {tc("previous")}
                  </button>
                  <span className="text-sm text-slate-500">
                    {tc("page")} {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => pushParams({ page: String(page + 1) })}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-40 dark:border-slate-700"
                  >
                    {tc("next")}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs lg:hidden">
          <div className="h-full w-full max-w-xs overflow-y-auto bg-white p-5 shadow-2xl dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between font-bold">
              <span>{t("filters")}</span>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterForm}
          </div>
        </div>
      )}
    </div>
  );
}
