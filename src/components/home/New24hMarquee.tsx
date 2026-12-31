"use client";

import { useLocale } from "next-intl";
import { Clock, ImageOff, MapPin } from "lucide-react";
import { Link } from "@/i18n/routing";
import { formatBDT, formatRelativeDate, resolveMediaUrl } from "@/lib/format";
import type { ListingItem } from "@/types/api";

export function New24hMarquee({ listings }: { listings: ListingItem[] }) {
  const locale = useLocale();
  const isBn = locale === "bn";

  // Strictly enforce last 24 hours filter client-side too
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const fresh = listings.filter((item) => {
    const ts = Date.parse(item.published_at || item.created_at);
    return Number.isFinite(ts) && ts >= cutoff;
  });

  if (fresh.length === 0) return null;

  // Duplicate cards so the CSS marquee loops seamlessly across wide viewports
  const repeated =
    fresh.length >= 4
      ? [...fresh, ...fresh]
      : [...fresh, ...fresh, ...fresh, ...fresh];

  return (
    <div className="relative mt-10 w-full overflow-hidden pb-2">
      {/* Subtle left & right edge fade matching reference hero strip */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent dark:from-slate-950"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent dark:from-slate-950"
      />
      {/* Soft bottom fade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-white to-transparent dark:from-slate-950"
      />

      <div className="marquee-track items-end gap-4 px-4" style={{ animationDuration: "38s" }}>
        {repeated.map((item, idx) => {
          const img = resolveMediaUrl(item.images?.[0]?.thumb_url || item.images?.[0]?.url);
          const tall = idx % 2 === 1;
          return (
            <Link
              key={`${item.id}-${idx}`}
              href={`/item/${item.slug}`}
              className={`group relative flex shrink-0 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_6px_28px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:border-emerald-400 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 ${
                tall ? "h-64 w-60 sm:w-64" : "h-56 w-52 sm:w-56"
              }`}
            >
              {/* NEW 24H badge */}
              <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-xs">
                <Clock className="h-2.5 w-2.5" />
                {isBn ? "নতুন ২৪ ঘণ্টা" : "New 24h"}
              </span>

              <div className="relative flex-1 overflow-hidden bg-slate-100 dark:bg-slate-800">
                {img ? (
                  <img
                    src={img}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <ImageOff className="h-9 w-9" />
                  </div>
                )}
              </div>

              <div className="p-3.5 text-left">
                <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                  {item.title}
                </h3>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {formatBDT(item.price_bdt, locale, isBn ? "যোগাযোগ" : "Contact")}
                  </span>
                  <span className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {formatRelativeDate(item.published_at || item.created_at, locale)}
                  </span>
                </div>
                {item.location?.public_area_label && (
                  <div className="mt-1 flex items-center gap-1 truncate text-[10px] text-slate-500 dark:text-slate-400">
                    <MapPin className="h-2.5 w-2.5 shrink-0 text-emerald-600" />
                    <span className="truncate">{item.location.public_area_label}</span>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
