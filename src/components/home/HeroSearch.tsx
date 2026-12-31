"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { pickLocaleName } from "@/lib/format";
import type { CategoryItem } from "@/types/api";

export function HeroSearch({ categories }: { categories: CategoryItem[] }) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const th = useTranslations("hero");
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(`/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  }

  return (
    <div className="mt-7">
      <form
        onSubmit={submit}
        className="mx-auto flex max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 shadow-2xl dark:bg-slate-900"
      >
        <div className="flex flex-1 items-center gap-2 pl-3">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-base dark:text-white"
          />
        </div>
        <button
          type="submit"
          className="btn-primary shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold sm:px-7"
        >
          {t("search")}
        </button>
      </form>

      {categories.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-400">{th("popular")}</span>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/search?category_id=${cat.id}`}
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-slate-100 backdrop-blur-xs transition hover:border-emerald-400 hover:bg-emerald-500/20"
            >
              {pickLocaleName(cat, locale)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
