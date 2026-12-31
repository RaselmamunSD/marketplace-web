"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Eye,
  Flag,
  Heart,
  ImageOff,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  ShieldAlert,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { ListingCard } from "@/components/listings/ListingCard";
import { Link, useRouter } from "@/i18n/routing";
import { apiRequest, ApiClientError } from "@/lib/api";
import { formatBDT, formatNumber, formatRelativeDate, resolveMediaUrl } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import type { ListingItem, PublicSeller } from "@/types/api";

export function ListingDetailClient({
  listing,
  seller,
}: {
  listing: ListingItem;
  seller: PublicSeller | null;
}) {
  const locale = useLocale();
  const t = useTranslations("listing");
  const tc = useTranslations("chat");
  const router = useRouter();
  const { user } = useAuthStore();

  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Suspicious / scam");
  const [reportDetails, setReportDetails] = useState("");

  const activeImg = listing.images?.[activeIdx];
  const activeUrl = resolveMediaUrl(activeImg?.url);

  const similarQuery = useQuery({
    queryKey: ["similar-listings", listing.id],
    queryFn: () => apiRequest<ListingItem[]>(`/listings/${listing.id}/similar?limit=4`),
  });
  const similarItems = similarQuery.data?.data ?? [];

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function handleStartChat() {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      const res = await apiRequest<{ id: string }>("/conversations", {
        method: "POST",
        auth: true,
        body: JSON.stringify({ listing_id: listing.id }),
      });
      router.push(`/messages?c=${res.data.id}`);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Unable to start chat.");
    }
  }

  async function handleRevealPhone() {
    setPhoneError(null);
    try {
      const res = await apiRequest<{ phone: string }>(`/listings/${listing.id}/phone`);
      setPhone(res.data.phone);
    } catch (err) {
      setPhoneError(err instanceof ApiClientError ? err.message : t("phoneHidden"));
    }
  }

  async function handleFavorite() {
    if (!user) {
      showToast(locale === "bn" ? "সেভ করতে লগইন করুন" : "Please log in to save ads");
      return;
    }
    if (favorited) {
      await apiRequest(`/favorites/${listing.id}`, { method: "DELETE", auth: true });
      setFavorited(false);
    } else {
      await apiRequest(`/favorites/${listing.id}`, { method: "POST", auth: true });
      setFavorited(true);
    }
  }

  async function handleShare() {
    await navigator.clipboard.writeText(window.location.href);
    showToast(t("linkCopied"));
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      showToast(locale === "bn" ? "রিপোর্ট করতে লগইন করুন" : "Please log in to report");
      return;
    }
    await apiRequest(`/listings/${listing.id}/report`, {
      method: "POST",
      auth: true,
      body: JSON.stringify({ reason: reportReason, details: reportDetails || null }),
    });
    setReportOpen(false);
    setReportDetails("");
    showToast(t("reportSuccess"));
  }

  const attrEntries = Object.entries(listing.attributes || {});

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link
        href="/search"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backToSearch")}
      </Link>

      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {toast}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Main Column */}
        <div className="space-y-6">
          <div className="surface-card overflow-hidden rounded-2xl">
            <div
              onClick={() => activeUrl && setZoomOpen(true)}
              className={`relative aspect-[16/10] w-full bg-slate-100 dark:bg-slate-800 ${activeUrl ? "cursor-zoom-in" : ""}`}
            >
              {activeUrl ? (
                <img src={activeUrl} alt={listing.title} className="h-full w-full object-contain" />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">
                  <ImageOff className="h-12 w-12" />
                </div>
              )}
              {listing.status === "sold" && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55">
                  <span className="rounded-xl bg-slate-900 px-6 py-2 text-xl font-bold uppercase text-white">
                    {t("sold")}
                  </span>
                </div>
              )}
            </div>

            {listing.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-t border-slate-200 p-3 dark:border-slate-800">
                {listing.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                      idx === activeIdx ? "border-emerald-600" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={resolveMediaUrl(img.thumb_url || img.url)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Details */}
          <div className="surface-card rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{listing.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  {listing.location?.public_area_label && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {listing.location.public_area_label}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatRelativeDate(listing.published_at || listing.created_at, locale)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    {formatNumber(listing.views_count, locale)} {t("views")}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleFavorite}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700"
                >
                  <Heart className={`h-4 w-4 ${favorited ? "fill-red-500 text-red-500" : ""}`} />
                  {favorited ? t("saved") : t("save")}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700"
                >
                  <Share2 className="h-4 w-4" />
                  {t("share")}
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-y border-slate-200 py-4 dark:border-slate-800">
              <span className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatBDT(listing.price_bdt, locale, t("contactForPrice"))}
              </span>
              {listing.price_type === "negotiable" && listing.price_bdt !== null && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {t("negotiable")}
                </span>
              )}
              {listing.delivery_available && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Truck className="h-3.5 w-3.5 text-emerald-600" />
                  {t("deliveryAvailable")}
                </span>
              )}
            </div>

            {/* Specs */}
            <div className="mt-6">
              <h2 className="mb-3 text-base font-bold">{t("specs")}</h2>
              <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <dt className="text-xs text-slate-500">{locale === "bn" ? "অবস্থা" : "Condition"}</dt>
                  <dd className="font-semibold capitalize">{listing.condition}</dd>
                </div>
                {listing.brand && (
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <dt className="text-xs text-slate-500">{locale === "bn" ? "ব্র্যান্ড" : "Brand"}</dt>
                    <dd className="font-semibold">{listing.brand}</dd>
                  </div>
                )}
                {listing.model && (
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <dt className="text-xs text-slate-500">{locale === "bn" ? "মডেল" : "Model"}</dt>
                    <dd className="font-semibold">{listing.model}</dd>
                  </div>
                )}
                {attrEntries.map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <dt className="text-xs text-slate-500">{k.replace(/_/g, " ")}</dt>
                    <dd className="font-semibold">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6">
              <h2 className="mb-2 text-base font-bold">{t("description")}</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {listing.description}
              </p>
            </div>
          </div>
        </div>

        {/* Seller Sidebar */}
        <aside className="space-y-4">
          <div className="surface-card rounded-2xl p-5">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
              {t("sellerInfo")}
            </h2>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white">
                {(seller?.full_name || "S").slice(0, 1).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-bold">
                  <span>{seller?.full_name || "Seller"}</span>
                  {seller?.is_verified_seller && (
                    <BadgeCheck className="h-4 w-4 text-emerald-600" />
                  )}
                </div>
                {seller?.member_since && (
                  <p className="text-xs text-slate-500">
                    {t("memberSince")} {new Date(seller.member_since).getFullYear()}
                  </p>
                )}
              </div>
            </div>

            {seller?.phone_verified && (
              <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <BadgeCheck className="h-3.5 w-3.5" />
                {t("verifiedPhone")}
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              {user?.id !== listing.seller_id && (
                <button
                  type="button"
                  onClick={handleStartChat}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  <MessageSquare className="h-4 w-4" />
                  {tc("chatWithSeller")}
                </button>
              )}
              {phone ? (
                <a
                  href={`tel:${phone}`}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold"
                >
                  <Phone className="h-4 w-4" />
                  {phone}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleRevealPhone}
                  disabled={!listing.show_phone}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold"
                >
                  <Phone className="h-4 w-4" />
                  {listing.show_phone ? t("revealPhone") : t("phoneHidden")}
                </button>
              )}
              {phoneError && <p className="text-xs text-red-600">{phoneError}</p>}

              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-red-950/30"
              >
                <Flag className="h-3.5 w-3.5" />
                {t("report")}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <div className="mb-1 flex items-center gap-1.5 font-bold">
              <ShieldAlert className="h-4 w-4" />
              {locale === "bn" ? "নিরাপত্তা টিপস" : "Safety Reminder"}
            </div>
            {t("safetyNote")}
          </div>
        </aside>
      </div>

      {/* Similar Advertisements (pgvector semantic similarity) */}
      {similarItems.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            <h2 className="text-xl font-bold">
              {locale === "bn" ? "অনুরূপ বিজ্ঞাপন" : "Similar Advertisements"}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {similarItems.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Zoom */}
      {zoomOpen && activeUrl && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <img src={activeUrl} alt={listing.title} className="max-h-[90vh] max-w-[90vw] object-contain" />
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={submitReport} className="surface-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold">{t("reportTitle")}</h3>
              <button type="button" onClick={() => setReportOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mb-1 block text-xs font-semibold">{t("reportReason")}</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="Suspicious / scam">Suspicious / scam</option>
              <option value="Fake or misleading price">Fake or misleading price</option>
              <option value="Duplicate listing">Duplicate listing</option>
              <option value="Prohibited item">Prohibited item</option>
            </select>
            <label className="mb-1 block text-xs font-semibold">{t("reportDetails")}</label>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              className="mb-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            <button type="submit" className="btn-primary w-full rounded-xl py-2.5 text-sm font-semibold">
              {t("reportSubmit")}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
