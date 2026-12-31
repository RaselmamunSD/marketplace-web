import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import { HeroSearch } from "@/components/home/HeroSearch";
import { ListingCard } from "@/components/listings/ListingCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Link } from "@/i18n/routing";
import { serverFetch } from "@/lib/api";
import { pickLocaleName } from "@/lib/format";
import type { CategoryItem, ListingItem } from "@/types/api";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("hero");
  const th = await getTranslations("home");

  const [catsRes, listingsRes, trendingRes] = await Promise.all([
    serverFetch<CategoryItem[]>("/categories", 60),
    serverFetch<ListingItem[]>("/listings?limit=8", 30),
    serverFetch<ListingItem[]>("/recommendations/trending?limit=4", 60),
  ]);

  const categories = catsRes?.data ?? [];
  const listings = listingsRes?.data ?? [];
  const trending = trendingRes?.data ?? [];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white dark:bg-slate-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.28),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(5,150,105,0.18),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t("badge")}
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl sm:leading-tight">
              {t("title")}
            </h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg">{t("subtitle")}</p>
            <HeroSearch categories={categories.slice(0, 5)} />
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {categories.length} {t("statsAds")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                8 {t("statsDivisions")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {t("statsSafe")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold sm:text-2xl">{th("browseCategories")}</h2>
          <Link
            href="/search"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-600 dark:text-emerald-400"
          >
            {th("viewAll")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/search?category_id=${cat.id}`}
              className="surface-card group flex items-center gap-3.5 rounded-xl p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:hover:border-emerald-600"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-950/70 dark:text-emerald-400">
                <CategoryIcon name={cat.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {pickLocaleName(cat, locale)}
                </div>
                {cat.children && cat.children.length > 0 && (
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {cat.children.map((c) => pickLocaleName(c, locale)).join(", ")}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Advertisements */}
      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold sm:text-2xl">{th("latestAds")}</h2>
          <Link
            href="/search?sort=newest"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-600 dark:text-emerald-400"
          >
            {th("viewAll")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {listings.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {listings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        ) : (
          <div className="surface-card rounded-2xl p-10 text-center">
            <h3 className="text-lg font-semibold">{th("noAdsTitle")}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {th("noAdsBody")}
            </p>
            <Link
              href="/post-ad"
              className="btn-primary mt-5 inline-flex items-center rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              {locale === "bn" ? "ফ্রি বিজ্ঞাপন দিন" : "Post Free Ad"}
            </Link>
          </div>
        )}
      </section>

      {/* Recommended & Trending (AI Search) */}
      {trending.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              {locale === "bn" ? "আপনার জন্য জনপ্রিয় ও রেকমেন্ডেড" : "Trending & Recommended"}
            </h2>
            <Link
              href="/search?mode=hybrid"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-600 dark:text-emerald-400"
            >
              {th("viewAll")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {trending.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Safety Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-8">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="mb-4 flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="text-lg font-bold">{th("safetyTitle")}</h2>
          </div>
          <div className="grid gap-4 text-sm text-slate-700 md:grid-cols-3 dark:text-slate-300">
            <div className="rounded-xl bg-white/80 p-4 dark:bg-slate-900/60">{th("safety1")}</div>
            <div className="rounded-xl bg-white/80 p-4 dark:bg-slate-900/60">{th("safety2")}</div>
            <div className="rounded-xl bg-white/80 p-4 dark:bg-slate-900/60">{th("safety3")}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
