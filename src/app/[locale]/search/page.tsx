import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { SearchPageClient } from "@/components/search/SearchPageClient";

export default async function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        </div>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
