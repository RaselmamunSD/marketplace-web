"use client";

import { useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { ListingCard } from "@/components/listings/ListingCard";
import { Link } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { ListingItem, SavedSearchItem } from "@/types/api";

export default function FavoritesPage() {
  const t = useTranslations("dashboard");
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const favsQuery = useQuery({
    queryKey: ["favorites"],
    enabled: Boolean(user),
    queryFn: () => apiRequest<ListingItem[]>("/favorites", { auth: true }),
  });

  const savedQuery = useQuery({
    queryKey: ["saved-searches"],
    enabled: Boolean(user),
    queryFn: () => apiRequest<SavedSearchItem[]>("/search/saved", { auth: true }),
  });

  async function deleteSaved(id: string) {
    await apiRequest(`/search/saved/${id}`, { method: "DELETE", auth: true });
    queryClient.invalidateQueries({ queryKey: ["saved-searches"] });
  }

  const favs = favsQuery.data?.data ?? [];
  const saved = savedQuery.data?.data ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <section>
        <h1 className="mb-4 text-2xl font-bold">{t("favorites")}</h1>
        {favs.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-slate-500">
            {t("noFavorites")}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {favs.map((item) => (
              <ListingCard key={item.id} listing={item} initialFavorited />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">{t("savedSearches")}</h2>
        {saved.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-slate-500">
            {t("noSavedSearches")}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {saved.map((s) => {
              const qs = new URLSearchParams(s.query_params).toString();
              return (
                <div key={s.id} className="surface-card flex items-center justify-between rounded-xl p-4">
                  <Link href={`/search?${qs}`} className="font-semibold hover:text-emerald-700">
                    {s.label}
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteSaved(s.id)}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
