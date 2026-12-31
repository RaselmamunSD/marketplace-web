import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ListingDetailClient } from "@/components/listings/ListingDetailClient";
import { serverFetch } from "@/lib/api";
import type { ListingItem, PublicSeller } from "@/types/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await serverFetch<ListingItem>(`/listings/${slug}`, 30);
  if (!res?.data) return { title: "Listing not found" };
  const ad = res.data;
  return {
    title: ad.title,
    description: ad.description.slice(0, 155),
    robots: ad.seo_robots,
    openGraph: {
      title: ad.title,
      description: ad.description.slice(0, 155),
    },
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const res = await serverFetch<ListingItem>(`/listings/${slug}`, 10);
  if (!res?.data) notFound();
  const listing = res.data;

  const sellerRes = await serverFetch<PublicSeller>(`/users/${listing.seller_id}/public`, 60);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    offers:
      listing.price_bdt !== null
        ? {
            "@type": "Offer",
            priceCurrency: "BDT",
            price: listing.price_bdt,
            availability:
              listing.status === "sold"
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ListingDetailClient listing={listing} seller={sellerRes?.data ?? null} />
    </>
  );
}
