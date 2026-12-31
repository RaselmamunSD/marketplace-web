"use client";

import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Eye, Heart, Pause, Phone, Play, Plus, Settings, Store, Trash2 } from "lucide-react";
import { Link } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatNumber, resolveMediaUrl } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import type { ListingItem } from "@/types/api";

export default function DashboardPage() {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const tl = useTranslations("listing");
  const queryClient = useQueryClient();
  const { user, hydrated } = useAuthStore();

  const adsQuery = useQuery({
    queryKey: ["my-listings"],
    enabled: Boolean(user),
    queryFn: () => apiRequest<ListingItem[]>("/listings/me", { auth: true }),
  });

  if (hydrated && !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="surface-card rounded-2xl p-8">
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <Link href="/login" className="btn-primary mt-4 inline-flex rounded-xl px-6 py-2.5 text-sm font-semibold">
            {locale === "bn" ? "লগইন করুন" : "Log in"}
          </Link>
        </div>
      </div>
    );
  }

  const ads = adsQuery.data?.data ?? [];
  const activeCount = ads.filter((a) => a.status === "active").length;
  const totalViews = ads.reduce((sum, a) => sum + a.views_count, 0);
  const totalReveals = ads.reduce((sum, a) => sum + a.phone_reveals_count, 0);

  async function runAction(id: string, action: string, method = "POST") {
    if (action === "delete" && !window.confirm(t("deleteConfirm"))) return;
    const path = action === "delete" ? `/listings/${id}` : `/listings/${id}/${action}`;
    await apiRequest(path, { method, auth: true });
    queryClient.invalidateQueries({ queryKey: ["my-listings"] });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="text-sm text-slate-500">{user?.full_name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/store" className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Store className="h-3.5 w-3.5" /> {locale === "bn" ? "আমার স্টোর" : "My Store"}
          </Link>
          <Link href="/dashboard/favorites" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            <Heart className="h-3.5 w-3.5" /> {t("favorites")}
          </Link>
          <Link href="/dashboard/settings" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
            <Settings className="h-3.5 w-3.5" /> {t("settings")}
          </Link>
          <Link href="/post-ad" className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold">
            <Plus className="h-4 w-4" /> {locale === "bn" ? "নতুন বিজ্ঞাপন" : "Post Ad"}
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: t("totalAds"), value: ads.length },
          { label: t("activeAds"), value: activeCount },
          { label: t("totalViews"), value: totalViews },
          { label: t("phoneReveals"), value: totalReveals },
        ].map((kpi) => (
          <div key={kpi.label} className="surface-card rounded-2xl p-5">
            <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {formatNumber(kpi.value, locale)}
            </div>
          </div>
        ))}
      </div>

      {/* Listings Table */}
      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="border-b border-slate-200 px-5 py-4 font-bold dark:border-slate-800">
          {t("myAds")}
        </div>
        {adsQuery.isLoading ? (
          <div className="p-8 text-center text-sm text-slate-500">...</div>
        ) : ads.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-500">{t("noAds")}</p>
            <Link href="/post-ad" className="btn-primary mt-4 inline-flex rounded-xl px-5 py-2 text-sm font-semibold">
              {locale === "bn" ? "ফ্রি বিজ্ঞাপন দিন" : "Post Free Ad"}
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {ads.map((ad) => (
              <div key={ad.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <img
                  src={resolveMediaUrl(ad.images?.[0]?.thumb_url) || undefined}
                  alt=""
                  className="h-16 w-20 shrink-0 rounded-lg bg-slate-100 object-cover dark:bg-slate-800"
                />
                <div className="min-w-0 flex-1">
                  <Link href={`/item/${ad.slug}`} className="truncate font-semibold hover:text-emerald-700">
                    {ad.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {formatBDT(ad.price_bdt, locale, tl("contactForPrice"))}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold uppercase dark:bg-slate-800">
                      {ad.status}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> {ad.views_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" /> {ad.phone_reveals_count}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {ad.status === "draft" && (
                    <button onClick={() => runAction(ad.id, "publish")} className="btn-primary rounded-lg px-2.5 py-1.5 font-semibold">
                      {t("publish")}
                    </button>
                  )}
                  {ad.status === "active" && (
                    <>
                      <button onClick={() => runAction(ad.id, "pause")} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold dark:border-slate-700">
                        <Pause className="h-3 w-3" /> {t("pause")}
                      </button>
                      <button onClick={() => runAction(ad.id, "reserve")} className="rounded-lg border border-amber-300 px-2.5 py-1.5 font-semibold text-amber-700 dark:border-amber-800 dark:text-amber-300">
                        {t("reserve")}
                      </button>
                      <button onClick={() => runAction(ad.id, "sold")} className="rounded-lg border border-emerald-300 px-2.5 py-1.5 font-semibold text-emerald-700 dark:border-emerald-800 dark:text-emerald-300">
                        {t("markSold")}
                      </button>
                    </>
                  )}
                  {ad.status === "paused" && (
                    <button onClick={() => runAction(ad.id, "resume")} className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 px-2.5 py-1.5 font-semibold text-emerald-700">
                      <Play className="h-3 w-3" /> {t("resume")}
                    </button>
                  )}
                  <button onClick={() => runAction(ad.id, "duplicate")} title={t("duplicate")} className="rounded-lg border border-slate-200 p-1.5 dark:border-slate-700">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => runAction(ad.id, "delete", "DELETE")} title={t("delete")} className="rounded-lg border border-red-200 p-1.5 text-red-600 dark:border-red-900">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
