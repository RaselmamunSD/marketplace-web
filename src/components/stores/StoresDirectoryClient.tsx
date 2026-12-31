"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Search, Star, Store, Users } from "lucide-react";
import { Link } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";

interface StoreSummary {
  id: string;
  slug: string;
  name: string;
  business_type: string;
  description?: string | null;
  address?: string | null;
  is_verified: boolean;
  followers_count: number;
  rating_avg: number;
  reviews_count: number;
}

export function StoresDirectoryClient() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (type) params.set("business_type", type);
  if (verifiedOnly) params.set("verified_only", "true");

  const query = useQuery({
    queryKey: ["stores-directory", params.toString()],
    queryFn: () => apiRequest<StoreSummary[]>(`/stores?${params.toString()}`),
  });

  const stores = query.data?.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
          <Store className="h-6 w-6 text-emerald-600" />
          {isBn ? "ব্যবসায়িক স্টোর ও ডিলার" : "Business Stores & Dealers"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isBn
            ? "ভেরিফায়েড শপ, কার ডিলার, প্রপার্টি এজেন্সি এবং সার্ভিস প্রোভাইডার খুঁজুন।"
            : "Discover verified shops, car dealers, property agencies, and service providers."}
        </p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isBn ? "স্টোরের নাম লিখুন..." : "Search stores..."}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-9 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">{isBn ? "সব ধরন" : "All Types"}</option>
          <option value="electronics_shop">Electronics Shop</option>
          <option value="car_dealer">Car Dealer</option>
          <option value="property_agency">Property Agency</option>
          <option value="recruiter">Recruiter</option>
          <option value="service_provider">Service Provider</option>
          <option value="general">General Store</option>
        </select>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-900">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />
          {isBn ? "শুধু ভেরিফায়েড" : "Verified Only"}
        </label>
      </div>

      {query.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="surface-card h-40 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : stores.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-slate-500">
          {isBn ? "কোনো স্টোর পাওয়া যায়নি।" : "No stores found."}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((s) => (
            <Link
              key={s.id}
              href={`/store/${s.slug}`}
              className="surface-card group flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                    {s.name}
                  </h2>
                  {s.is_verified && <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />}
                </div>
                <div className="mt-1 text-xs capitalize text-emerald-700 dark:text-emerald-400">
                  {s.business_type.replace(/_/g, " ")}
                </div>
                {s.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {s.description}
                  </p>
                )}
              </div>
              <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {s.followers_count}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {s.rating_avg.toFixed(1)} ({s.reviews_count})
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
