import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { StorefrontClient, type StoreDetail } from "@/components/stores/StorefrontClient";
import { serverFetch } from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await serverFetch<StoreDetail>(`/stores/${slug}`, 30);
  if (!res?.data) return { title: "Store not found" };
  return {
    title: res.data.name,
    description: (res.data.description || `${res.data.name} storefront on AponBazar`).slice(0, 155),
    openGraph: {
      title: res.data.name,
      description: (res.data.description || `${res.data.name} storefront on AponBazar`).slice(0, 155),
    },
  };
}

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const res = await serverFetch<StoreDetail>(`/stores/${slug}`, 15);
  if (!res?.data) notFound();
  const store = res.data;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: store.name,
    description: store.description || undefined,
    telephone: store.contact_phone || undefined,
    address: store.address || undefined,
    aggregateRating:
      store.reviews_count > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: store.rating_avg,
            reviewCount: store.reviews_count,
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StorefrontClient store={store} />
    </>
  );
}
