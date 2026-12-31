"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Clock, Heart, ImageOff, MapPin, Truck } from "lucide-react";
import { Link } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatRelativeDate, resolveMediaUrl } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import type { ListingItem } from "@/types/api";

export function ListingCard({
  listing,
  initialFavorited = false,
}: {
  listing: ListingItem;
  initialFavorited?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("listing");
  const { user } = useAuthStore();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [saving, setSaving] = useState(false);

  const cover = listing.images?.[0];
  const imgUrl = resolveMediaUrl(cover?.thumb_url || cover?.url);

  async function toggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user || saving) return;
    setSaving(true);
    try {
      if (favorited) {
        await apiRequest(`/favorites/${listing.id}`, { method: "DELETE", auth: true });
        setFavorited(false);
      } else {
        await apiRequest(`/favorites/${listing.id}`, { method: "POST", auth: true });
        setFavorited(true);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Link
      href={`/item/${listing.slug}`}
      className="surface-card group flex flex-col overflow-hidden rounded-xl shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:hover:border-emerald-700"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <ImageOff className="h-8 w-8" />
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {listing.is_sponsored && (
            <span className="rounded-md bg-sky-600/95 px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              {t("sponsored")}
            </span>
          )}
          {listing.status === "reserved" && (
            <span className="rounded-md bg-amber-600/95 px-2 py-0.5 text-[11px] font-semibold text-white">
              {t("reserved")}
            </span>
          )}
          {listing.status === "sold" && (
            <span className="rounded-md bg-slate-900/90 px-2 py-0.5 text-[11px] font-semibold text-white">
              {t("sold")}
            </span>
          )}
        </div>

        {user && (
          <button
            type="button"
            onClick={toggleFavorite}
            aria-label={favorited ? t("saved") : t("save")}
            className="absolute top-2.5 right-2.5 rounded-full bg-white/90 p-2 text-slate-700 shadow-sm backdrop-blur-xs transition hover:scale-105 dark:bg-slate-900/80 dark:text-slate-200"
          >
            <Heart
              className={`h-4 w-4 ${favorited ? "fill-red-500 text-red-500" : ""}`}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
            {formatBDT(listing.price_bdt, locale, t("contactForPrice"))}
          </span>
          {listing.price_type === "negotiable" && listing.price_bdt !== null && (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t("negotiable")}
            </span>
          )}
        </div>

        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
          {listing.title}
        </h3>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-xs text-slate-500 dark:text-slate-400">
          {listing.location?.public_area_label && (
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{listing.location.public_area_label}</span>
            </span>
          )}
          {listing.distance_km !== undefined && (
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {listing.distance_km} km
            </span>
          )}
          {listing.delivery_available && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <Truck className="h-3.5 w-3.5" />
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatRelativeDate(listing.published_at || listing.created_at, locale)}
          </span>
        </div>
      </div>
    </Link>
  );
}
