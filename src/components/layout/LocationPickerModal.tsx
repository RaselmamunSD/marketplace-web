"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight, MapPin, Navigation, Search, X } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { pickLocaleName } from "@/lib/format";
import { useLocationStore } from "@/store/useLocationStore";
import type { LocationItem } from "@/types/api";

export interface SelectedLocationPayload {
  division?: LocationItem | null;
  district?: LocationItem | null;
  area?: LocationItem | null;
}

interface DistrictSummaryItem extends LocationItem {
  division_id: string;
  ads_count: number;
}

const PINNED_SLUGS = ["chattogram", "dhaka"];

function formatAdsCount(count: number, isBn: boolean): string {
  const spaced = count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return isBn ? `${spaced} টি বিজ্ঞাপন` : `${spaced} ads`;
}

export function LocationPickerModal({
  open,
  onClose,
  onPicked,
}: {
  open: boolean;
  onClose: () => void;
  onPicked?: (loc: SelectedLocationPayload | null) => void;
}) {
  const locale = useLocale();
  const isBn = locale === "bn";
  const tc = useTranslations("common");
  const { district: currentDist, division: currentDiv, setLocation, clearLocation } =
    useLocationStore();

  const [districts, setDistricts] = useState<DistrictSummaryItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    setGeoError(null);
    setLoading(true);
    apiRequest<DistrictSummaryItem[]>("/locations/districts-summary")
      .then((res) => setDistricts(res.data))
      .catch(async () => {
        // Fallback to divisions if districts-summary isn't available yet
        try {
          const divs = await apiRequest<LocationItem[]>("/locations/divisions");
          setDistricts(
            divs.data.map((d) => ({ ...d, division_id: d.id, ads_count: 0 }))
          );
        } catch {
          setDistricts([]);
        }
      })
      .finally(() => setLoading(false));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return districts;
    return districts.filter(
      (d) =>
        d.name_en.toLowerCase().includes(q) ||
        d.name_bn.toLowerCase().includes(q) ||
        (d.slug ?? "").toLowerCase().includes(q)
    );
  }, [districts, query]);

  const { pinned, columns } = useMemo(() => {
    const pinnedItems = query.trim()
      ? []
      : PINNED_SLUGS.map((slug) =>
          districts.find(
            (d) => d.slug?.toLowerCase().includes(slug) || d.name_en.toLowerCase() === slug
          )
        ).filter((d): d is DistrictSummaryItem => Boolean(d));

    const sorted = [...filtered].sort((a, b) => a.name_en.localeCompare(b.name_en));

    // Group alphabetically by first letter
    const groups: { letter: string; items: DistrictSummaryItem[] }[] = [];
    let lastLetter = "";
    for (const item of sorted) {
      const letter = (item.name_en.charAt(0) || "#").toUpperCase();
      if (letter !== lastLetter) {
        groups.push({ letter, items: [item] });
        lastLetter = letter;
      } else {
        groups[groups.length - 1].items.push(item);
      }
    }

    // Balance rows evenly across 3 columns matching reference screenshot layout
    const totalRows = sorted.length;
    const colSize = Math.max(1, Math.ceil(totalRows / 3));
    const cols: { letter: string; showLetter: boolean; item: DistrictSummaryItem }[][] = [
      [],
      [],
      [],
    ];
    let idx = 0;
    for (const grp of groups) {
      grp.items.forEach((item, i) => {
        const colIdx = Math.min(2, Math.floor(idx / colSize));
        cols[colIdx].push({ letter: grp.letter, showLetter: i === 0, item });
        idx += 1;
      });
    }

    return { pinned: pinnedItems, columns: cols };
  }, [districts, filtered, query]);

  if (!open) return null;

  function commitSelection(payload: SelectedLocationPayload | null) {
    if (!payload) {
      clearLocation();
    } else {
      setLocation(payload);
    }
    onPicked?.(payload);
    onClose();
  }

  function handleSelectDistrict(d: DistrictSummaryItem) {
    commitSelection({
      division: {
        id: d.division_id,
        slug: d.slug,
        name_en: d.name_en,
        name_bn: d.name_bn,
        lat: d.lat,
        lon: d.lon,
      },
      district: d,
      area: null,
    });
  }

  function handleUseGps() {
    if (!navigator.geolocation) {
      setGeoError(isBn ? "আপনার ব্রাউজারে GPS সমর্থিত নয়।" : "Geolocation is not supported.");
      return;
    }
    setLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await apiRequest<{
            division: LocationItem | null;
            district: LocationItem | null;
            area: LocationItem;
          }>(`/locations/resolve?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
          commitSelection({
            division: res.data.division,
            district: res.data.district,
            area: res.data.area,
          });
        } catch {
          setGeoError(isBn ? "অবস্থান নির্ণয় করা যায়নি।" : "Could not resolve nearest area.");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setGeoError(isBn ? "লোকেশন পারমিশন পাওয়া যায়নি।" : "Location permission denied.");
        setLoading(false);
      }
    );
  }

  const renderRow = (d: DistrictSummaryItem, isPinned = false) => {
    const active = currentDist?.id === d.id || (!currentDist && currentDiv?.id === d.id && isPinned);
    return (
      <button
        key={`${isPinned ? "pin-" : ""}${d.id}`}
        type="button"
        onClick={() => handleSelectDistrict(d)}
        className="group flex w-full items-center justify-between gap-2 bg-white px-4 py-3 text-left text-sm transition hover:bg-emerald-50/45 dark:bg-slate-950 dark:hover:bg-slate-800/80"
      >
        <span className="truncate">
          <span
            className={`font-medium ${
              active
                ? "font-semibold text-emerald-700 dark:text-emerald-400"
                : "text-slate-800 group-hover:text-emerald-700 dark:text-slate-100"
            }`}
          >
            {pickLocaleName(d, locale)}
          </span>
          <span className="mx-1.5 text-slate-400">•</span>
          <span className="text-slate-500 dark:text-slate-400">
            {formatAdsCount(d.ads_count, isBn)}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-emerald-600 dark:text-slate-600" />
      </button>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "অবস্থান নির্বাচন করুন" : "Select location"}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-[2px] sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f4f7f9] shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {isBn ? "সারা বাংলাদেশ — লোকেশন নির্বাচন করুন" : "All Bangladesh — Select Location"}
            </h2>
          </div>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isBn ? "জেলা খুঁজুন..." : "Search district..."}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={handleUseGps}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <Navigation className="h-3 w-3" />
              {isBn ? "GPS" : "Near Me"}
            </button>

            <button
              type="button"
              onClick={() => commitSelection(null)}
              className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isBn ? "সব এলাকা" : "All BD"}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={tc("close")}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {geoError && (
          <div className="bg-red-50 px-5 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {geoError}
          </div>
        )}

        {/* 3-Column Alphabetical District Directory (Matching Reference Layout) */}
        <div className="overflow-y-auto p-4 sm:p-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">{tc("loading")}</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              {isBn ? "কোনো লোকেশন পাওয়া যায়নি।" : "No matching locations found."}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Column 1: Pinned Top Cities + First alphabetical column */}
              <div className="space-y-4">
                {pinned.length > 0 && (
                  <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/80 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
                    {pinned.map((d) => renderRow(d, true))}
                  </div>
                )}
                {columns[0].length > 0 && (
                  <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/80 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
                    {columns[0].map((entry) => (
                      <div key={entry.item.id} className="flex items-stretch">
                        {renderRow(entry.item)}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Column 2 with bold A–Z letter gutter */}
              <div className="space-y-0">
                <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/80 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
                  {columns[1].map((entry) => (
                    <div key={entry.item.id} className="flex items-center">
                      <span className="w-7 shrink-0 bg-[#f4f7f9] py-3 text-center text-xs font-bold text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                        {entry.showLetter ? entry.letter : ""}
                      </span>
                      <div className="min-w-0 flex-1">{renderRow(entry.item)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 3 with bold A–Z letter gutter */}
              <div className="space-y-0">
                <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200/80 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
                  {columns[2].map((entry) => (
                    <div key={entry.item.id} className="flex items-center">
                      <span className="w-7 shrink-0 bg-[#f4f7f9] py-3 text-center text-xs font-bold text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                        {entry.showLetter ? entry.letter : ""}
                      </span>
                      <div className="min-w-0 flex-1">{renderRow(entry.item)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
