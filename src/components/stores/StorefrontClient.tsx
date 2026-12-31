"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Building2,
  Clock,
  Globe,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  Store,
  Users,
  X,
} from "lucide-react";
import { ListingCard } from "@/components/listings/ListingCard";
import { useRouter } from "@/i18n/routing";
import { apiRequest, ApiClientError } from "@/lib/api";
import { formatNumber, resolveMediaUrl } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import type { ListingItem } from "@/types/api";

export interface StoreBranch {
  id: string;
  name: string;
  address: string;
  area_label?: string | null;
  phone?: string | null;
  opening_hours?: Record<string, string>;
  is_primary: boolean;
}

export interface StoreDetail {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  business_type: string;
  description?: string | null;
  logo_url?: string | null;
  cover_url?: string | null;
  address?: string | null;
  contact_phone?: string | null;
  contact_email?: string | null;
  website_url?: string | null;
  social_links?: Record<string, string>;
  opening_hours?: Record<string, string>;
  is_verified: boolean;
  followers_count: number;
  rating_avg: number;
  reviews_count: number;
  created_at: string;
  branches: StoreBranch[];
  listings: ListingItem[];
}

interface StoreReview {
  id: string;
  reviewer_id: string;
  rating: number;
  comment?: string | null;
  owner_reply?: string | null;
  created_at: string;
}

export function StorefrontClient({ store }: { store: StoreDetail }) {
  const locale = useLocale();
  const isBn = locale === "bn";
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useAuthStore();

  const [tab, setTab] = useState<"catalog" | "branches" | "reviews">("catalog");
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(store.followers_count);
  const [ratingAvg, setRatingAvg] = useState(store.rating_avg);
  const [reviewsCount, setReviewsCount] = useState(store.reviews_count);
  const [toast, setToast] = useState<string | null>(null);

  // Lead Inquiry Modal
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadName, setLeadName] = useState(user?.full_name || "");
  const [leadPhone, setLeadPhone] = useState(user?.phone || "");
  const [leadMsg, setLeadMsg] = useState("");
  const [leadSending, setLeadSending] = useState(false);

  // Review Form
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");

  const reviewsQuery = useQuery({
    queryKey: ["store-reviews", store.id],
    queryFn: () => apiRequest<StoreReview[]>(`/stores/${store.id}/reviews`),
    enabled: tab === "reviews",
  });

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function handleFollowToggle() {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      const res = await apiRequest<{ following: boolean; followers_count: number }>(
        `/stores/${store.id}/follow`,
        { method: following ? "DELETE" : "POST", auth: true }
      );
      setFollowing(res.data.following);
      setFollowersCount(res.data.followers_count);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Action failed.");
    }
  }

  async function submitLead(e: FormEvent) {
    e.preventDefault();
    setLeadSending(true);
    try {
      await apiRequest(`/stores/${store.id}/leads`, {
        method: "POST",
        auth: Boolean(user),
        body: JSON.stringify({
          name: leadName.trim(),
          phone: leadPhone.trim(),
          message: leadMsg.trim(),
          source: "storefront",
        }),
      });
      setLeadOpen(false);
      setLeadMsg("");
      showToast(isBn ? "আপনার বার্তা স্টোরে পাঠানো হয়েছে।" : "Your inquiry has been sent to the store.");
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Failed to send inquiry.");
    } finally {
      setLeadSending(false);
    }
  }

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      const res = await apiRequest<{
        store_rating_avg: number;
        store_reviews_count: number;
      }>(`/stores/${store.id}/reviews`, {
        method: "POST",
        auth: true,
        body: JSON.stringify({ rating: myRating, comment: myComment.trim() || null }),
      });
      setRatingAvg(res.data.store_rating_avg);
      setReviewsCount(res.data.store_reviews_count);
      setMyComment("");
      await qc.invalidateQueries({ queryKey: ["store-reviews", store.id] });
      showToast(isBn ? "রিভিউ জমা হয়েছে।" : "Review submitted.");
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Could not submit review.");
    }
  }

  const coverUrl = resolveMediaUrl(store.cover_url || undefined);
  const logoUrl = resolveMediaUrl(store.logo_url || undefined);
  const reviews = reviewsQuery.data?.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          {toast}
        </div>
      )}

      {/* Store Header Banner */}
      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="relative h-44 w-full bg-gradient-to-r from-slate-900 via-emerald-900 to-slate-900 sm:h-56">
          {coverUrl && <img src={coverUrl} alt={store.name} className="h-full w-full object-cover opacity-85" />}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="-mt-12 flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-emerald-600 text-2xl font-bold text-white shadow-md dark:border-slate-900">
                {logoUrl ? (
                  <img src={logoUrl} alt={store.name} className="h-full w-full object-cover" />
                ) : (
                  <Store className="h-9 w-9" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{store.name}</h1>
                  {store.is_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {isBn ? "ভেরিফায়েড স্টোর" : "Verified"}
                    </span>
                  )}
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {store.business_type.replace(/_/g, " ")}
                  </span>
                </div>
                {store.description && (
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                    {store.description}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-emerald-600" />
                    {formatNumber(followersCount, locale)} {isBn ? "ফলোয়ার" : "followers"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {ratingAvg.toFixed(1)} ({reviewsCount} {isBn ? "রিভিউ" : "reviews"})
                  </span>
                  {store.address && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {store.address}
                    </span>
                  )}
                  {store.contact_phone && (
                    <a href={`tel:${store.contact_phone}`} className="inline-flex items-center gap-1 hover:text-emerald-600">
                      <Phone className="h-3.5 w-3.5" />
                      {store.contact_phone}
                    </a>
                  )}
                  {store.website_url && (
                    <a href={store.website_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-emerald-600">
                      <Globe className="h-3.5 w-3.5" />
                      Website
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleFollowToggle}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  following
                    ? "border border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "btn-primary"
                }`}
              >
                <Heart className={`h-4 w-4 ${following ? "fill-emerald-600" : ""}`} />
                {following ? (isBn ? "ফলো করছেন" : "Following") : isBn ? "ফলো করুন" : "Follow"}
              </button>
              <button
                type="button"
                onClick={() => setLeadOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
              >
                <MessageSquare className="h-4 w-4 text-emerald-600" />
                {isBn ? "ইনকোয়ারি পাঠান" : "Send Inquiry"}
              </button>
            </div>
          </div>

          {store.opening_hours && Object.keys(store.opening_hours).length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-800">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              {Object.entries(store.opening_hours).map(([day, hrs]) => (
                <span key={day} className="rounded-lg bg-slate-100 px-2 py-0.5 capitalize dark:bg-slate-800">
                  {day.replace(/_/g, "-")}: {hrs}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {(
          [
            { id: "catalog", label: isBn ? `পণ্যসমূহ (${store.listings.length})` : `Catalog (${store.listings.length})` },
            { id: "branches", label: isBn ? `শাখাসমূহ (${store.branches.length})` : `Branches (${store.branches.length})` },
            { id: "reviews", label: isBn ? `রিভিউ (${reviewsCount})` : `Reviews (${reviewsCount})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === item.id
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="mt-6">
        {tab === "catalog" &&
          (store.listings.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {store.listings.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          ) : (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-slate-500">
              {isBn ? "এই স্টোরে এখনো কোনো সক্রিয় বিজ্ঞাপন নেই।" : "No active listings in this store yet."}
            </div>
          ))}

        {tab === "branches" &&
          (store.branches.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {store.branches.map((br) => (
                <div key={br.id} className="surface-card rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 font-bold">
                      <Building2 className="h-4 w-4 text-emerald-600" />
                      {br.name}
                    </h3>
                    {br.is_primary && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {isBn ? "প্রধান শাখা" : "Primary"}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    {br.address}
                  </p>
                  {br.phone && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Phone className="h-3.5 w-3.5" />
                      {br.phone}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-slate-500">
              {isBn ? "কোনো অতিরিক্ত শাখা যুক্ত করা হয়নি।" : "No additional branches listed."}
            </div>
          ))}

        {tab === "reviews" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="surface-card rounded-2xl p-8 text-center text-sm text-slate-500">
                  {isBn ? "এখনো কোনো রিভিউ নেই।" : "No reviews yet."}
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="surface-card rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(rev.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{rev.comment}</p>
                    )}
                    {rev.owner_reply && (
                      <div className="mt-3 rounded-xl border-l-2 border-emerald-500 bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                        <div className="mb-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                          {isBn ? "স্টোরের উত্তর" : "Store Reply"}
                        </div>
                        {rev.owner_reply}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={submitReview} className="surface-card h-fit rounded-2xl p-5">
              <h3 className="mb-3 font-bold">{isBn ? "রিভিউ লিখুন" : "Write a Review"}</h3>
              <div className="mb-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" onClick={() => setMyRating(star)}>
                    <Star
                      className={`h-6 w-6 ${
                        star <= myRating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={myComment}
                onChange={(e) => setMyComment(e.target.value)}
                placeholder={isBn ? "আপনার অভিজ্ঞতা লিখুন..." : "Share your experience..."}
                className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <button type="submit" className="btn-primary w-full rounded-xl py-2.5 text-sm font-semibold">
                {isBn ? "জমা দিন" : "Submit Review"}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Lead Inquiry Modal */}
      {leadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={submitLead} className="surface-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold">{isBn ? "স্টোরে ইনকোয়ারি পাঠান" : "Send Inquiry to Store"}</h3>
              <button type="button" onClick={() => setLeadOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder={isBn ? "আপনার নাম" : "Your Name"}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                required
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                placeholder={isBn ? "মোবাইল নম্বর" : "Phone Number"}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <textarea
                required
                rows={3}
                value={leadMsg}
                onChange={(e) => setLeadMsg(e.target.value)}
                placeholder={isBn ? "আপনার প্রশ্ন বা চাহিদা লিখুন..." : "Write your inquiry..."}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={leadSending}
                className="btn-primary w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {leadSending ? (isBn ? "পাঠানো হচ্ছে..." : "Sending...") : isBn ? "পাঠান" : "Send"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
