import type { MetadataRoute } from "next";
import { serverFetch } from "@/lib/api";
import type { ListingItem } from "@/types/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://aponbazar.com.bd";
  const entries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/bn`, changeFrequency: "hourly", priority: 1 },
    { url: `${siteUrl}/en`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/bn/search`, changeFrequency: "hourly", priority: 0.8 },
    { url: `${siteUrl}/en/search`, changeFrequency: "hourly", priority: 0.8 },
  ];

  const adsRes = await serverFetch<ListingItem[]>("/listings?limit=50", 300);
  for (const ad of adsRes?.data ?? []) {
    if (ad.status === "active") {
      entries.push({
        url: `${siteUrl}/bn/item/${ad.slug}`,
        lastModified: ad.updated_at,
        changeFrequency: "daily",
        priority: 0.7,
      });
    }
  }
  return entries;
}
