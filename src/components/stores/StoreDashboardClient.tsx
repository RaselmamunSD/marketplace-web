"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Building2,
  ExternalLink,
  MessageSquare,
  Plus,
  Star,
  Store,
  Users,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { apiRequest, ApiClientError } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";

interface MyStore {
  id: string;
  slug: string;
  name: string;
  business_type: string;
  description?: string | null;
  address?: string | null;
  contact_phone?: string | null;
  website_url?: string | null;
  is_verified: boolean;
  followers_count: number;
  rating_avg: number;
  reviews_count: number;
}

interface StoreAnalytics {
  store_id: string;
  followers_count: number;
  rating_avg: number;
  reviews_count: number;
  active_ads: number;
  sold_ads: number;
  pending_ads: number;
  total_views: number;
  total_phone_reveals: number;
  leads_by_status: Record<string, number>;
  total_leads: number;
}

interface StoreLead {
  id: string;
  name: string;
  phone: string;
  message: string;
  source: string;
  status: string;
  created_at: string;
}

interface StoreMember {
  id: string;
  user_id: string;
  role: string;
  created_at: string;
}

interface StoreReview {
  id: string;
  rating: number;
  comment?: string | null;
  owner_reply?: string | null;
  created_at: string;
}

export function StoreDashboardClient() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const qc = useQueryClient();
  const { user, hydrated } = useAuthStore();

  const [selectedId, setSelectedId] = useState<string>("");
  const [tab, setTab] = useState<"leads" | "branches" | "team" | "reviews" | "settings">("leads");
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Create store form
  const [cName, setCName] = useState("");
  const [cType, setCType] = useState("electronics_shop");
  const [cDesc, setCDesc] = useState("");
  const [cAddr, setCAddr] = useState("");
  const [cPhone, setCPhone] = useState("");

  // Add branch form
  const [bName, setBName] = useState("");
  const [bAddr, setBAddr] = useState("");
  const [bPhone, setBPhone] = useState("");

  // Add member form
  const [mUserId, setMUserId] = useState("");
  const [mRole, setMRole] = useState("sales_agent");

  // Edit store settings
  const [eName, setEName] = useState("");
  const [eDesc, setEDesc] = useState("");
  const [eAddr, setEAddr] = useState("");
  const [ePhone, setEPhone] = useState("");
  const [eWeb, setEWeb] = useState("");

  // Review replies map
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const storesQuery = useQuery({
    queryKey: ["my-stores"],
    enabled: Boolean(user),
    queryFn: () => apiRequest<MyStore[]>("/stores/me", { auth: true }),
  });

  const stores = storesQuery.data?.data ?? [];
  const activeStore = stores.find((s) => s.id === selectedId) ?? stores[0] ?? null;

  useEffect(() => {
    if (activeStore) {
      setSelectedId(activeStore.id);
      setEName(activeStore.name);
      setEDesc(activeStore.description || "");
      setEAddr(activeStore.address || "");
      setEPhone(activeStore.contact_phone || "");
      setEWeb(activeStore.website_url || "");
    }
  }, [activeStore?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const analyticsQuery = useQuery({
    queryKey: ["store-analytics", activeStore?.id],
    enabled: Boolean(activeStore),
    queryFn: () => apiRequest<StoreAnalytics>(`/stores/${activeStore!.id}/analytics`, { auth: true }),
  });

  const leadsQuery = useQuery({
    queryKey: ["store-leads", activeStore?.id],
    enabled: Boolean(activeStore && tab === "leads"),
    queryFn: () => apiRequest<StoreLead[]>(`/stores/${activeStore!.id}/leads`, { auth: true }),
  });

  const membersQuery = useQuery({
    queryKey: ["store-members", activeStore?.id],
    enabled: Boolean(activeStore && tab === "team"),
    queryFn: () => apiRequest<StoreMember[]>(`/stores/${activeStore!.id}/members`, { auth: true }),
  });

  const reviewsQuery = useQuery({
    queryKey: ["store-reviews-dash", activeStore?.id],
    enabled: Boolean(activeStore && tab === "reviews"),
    queryFn: () => apiRequest<StoreReview[]>(`/stores/${activeStore!.id}/reviews`),
  });

  const detailQuery = useQuery({
    queryKey: ["store-detail-dash", activeStore?.slug],
    enabled: Boolean(activeStore && tab === "branches"),
    queryFn: () =>
      apiRequest<{ branches: { id: string; name: string; address: string; phone?: string | null; is_primary: boolean }[] }>(
        `/stores/${activeStore!.slug}`
      ),
  });

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  }

  if (hydrated && !user) {
    return (
      <div className="mx-auto flex min-h-[68vh] max-w-md items-center justify-center px-4 py-14">
        <div className="surface-card flex w-full flex-col items-center justify-center rounded-3xl p-8 text-center shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:min-h-[420px] sm:p-10">
          {/* Smooth Animated Storefront Lottie-Style Illustration */}
          <div className="relative mb-6 flex h-32 w-32 items-center justify-center">
            <span
              aria-hidden
              className="absolute inset-0 animate-ping rounded-full bg-emerald-400/15"
              style={{ animationDuration: "2.8s" }}
            />
            <span
              aria-hidden
              className="absolute inset-2 rounded-full bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/60 dark:to-slate-900"
            />
            <svg viewBox="0 0 120 120" className="relative z-10 h-28 w-28" fill="none" aria-hidden>
              <ellipse cx="60" cy="100" rx="32" ry="6" fill="#15b876" opacity="0.16" />
              <g>
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0; 0 -5; 0 0"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
                {/* Store body */}
                <rect x="26" y="48" width="68" height="40" rx="8" fill="#ffffff" stroke="#15b876" strokeWidth="3" />
                {/* Display window */}
                <rect x="35" y="58" width="24" height="18" rx="4" fill="#ccf4e3" />
                {/* Door */}
                <rect x="67" y="58" width="18" height="30" rx="4" fill="#15b876" opacity="0.85" />
                <circle cx="80" cy="74" r="1.8" fill="#ffffff" />
                {/* Striped awning */}
                <path d="M22 48L30 28H90L98 48Z" fill="#15b876" />
                <path d="M38 28L34 48M52 28L51 48M68 28L69 48M82 28L86 48" stroke="#ffffff" strokeWidth="3" strokeOpacity="0.65" />
                <path d="M22 48C22 53 31 53 31 48C31 53 40 53 40 48C40 53 50 53 50 48C50 53 60 53 60 48C60 53 70 53 70 48C70 53 80 53 80 48C80 53 89 53 89 48C89 53 98 53 98 48" stroke="#119d64" strokeWidth="2.5" strokeLinecap="round" fill="#15b876" />
                {/* Verified badge */}
                <circle cx="94" cy="30" r="12" fill="#15b876" />
                <path d="M89 30L92.5 33.5L99.5 26.5" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g>
                <animate attributeName="opacity" values="0.3;1;0.3" dur="2.0s" repeatCount="indefinite" />
                <path d="M20 34L22 29L24 34L29 36L24 38L22 43L20 38L15 36L20 34Z" fill="#15b876" />
              </g>
              <g>
                <animate attributeName="opacity" values="1;0.25;1" dur="2.4s" repeatCount="indefinite" />
                <path d="M101 66L102.5 62L104 66L108 67.5L104 69L102.5 73L101 69L97 67.5L101 66Z" fill="#33cf8f" />
              </g>
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            {isBn ? "স্টোর ড্যাশবোর্ড" : "Store Dashboard"}
          </h1>
          <p className="mt-3 max-w-md text-sm text-slate-500 sm:text-base dark:text-slate-400">
            {isBn
              ? "আপনার বিজনেস স্টোর, শাখা, টিম ও লিড পরিচালনা করতে লগইন করুন।"
              : "Log in to manage your business storefront, branches, team, and buyer leads."}
          </p>

          <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="btn-primary inline-flex flex-1 min-w-[136px] items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold shadow-sm"
            >
              {isBn ? "লগইন করুন" : "Log in"}
            </Link>
            <Link
              href="/register"
              className="inline-flex flex-1 min-w-[136px] items-center justify-center rounded-xl border border-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
            >
              {isBn ? "নতুন অ্যাকাউন্ট" : "Create Account"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  async function handleCreateStore(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await apiRequest<MyStore>("/stores", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          name: cName.trim(),
          business_type: cType,
          description: cDesc.trim() || null,
          address: cAddr.trim() || null,
          contact_phone: cPhone.trim() || null,
        }),
      });
      setCreating(false);
      setCName("");
      setCDesc("");
      setCAddr("");
      setCPhone("");
      setSelectedId(res.data.id);
      await qc.invalidateQueries({ queryKey: ["my-stores"] });
      flash(isBn ? "স্টোর তৈরি সম্পন্ন হয়েছে।" : "Store created successfully.");
    } catch (err) {
      flash(err instanceof ApiClientError ? err.message : "Failed to create store.");
    }
  }

  async function handleLeadStatus(leadId: string, status: string) {
    if (!activeStore) return;
    await apiRequest(`/stores/${activeStore.id}/leads/${leadId}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({ status }),
    });
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["store-leads", activeStore.id] }),
      qc.invalidateQueries({ queryKey: ["store-analytics", activeStore.id] }),
    ]);
  }

  async function handleAddBranch(e: FormEvent) {
    e.preventDefault();
    if (!activeStore) return;
    await apiRequest(`/stores/${activeStore.id}/branches`, {
      method: "POST",
      auth: true,
      body: JSON.stringify({ name: bName.trim(), address: bAddr.trim(), phone: bPhone.trim() || null }),
    });
    setBName("");
    setBAddr("");
    setBPhone("");
    await qc.invalidateQueries({ queryKey: ["store-detail-dash", activeStore.slug] });
    flash(isBn ? "নতুন শাখা যোগ হয়েছে।" : "Branch added.");
  }

  async function handleAddMember(e: FormEvent) {
    e.preventDefault();
    if (!activeStore) return;
    try {
      await apiRequest(`/stores/${activeStore.id}/members`, {
        method: "POST",
        auth: true,
        body: JSON.stringify({ user_id: mUserId.trim(), role: mRole }),
      });
      setMUserId("");
      await qc.invalidateQueries({ queryKey: ["store-members", activeStore.id] });
      flash(isBn ? "টিম মেম্বার যুক্ত হয়েছে।" : "Team member added.");
    } catch (err) {
      flash(err instanceof ApiClientError ? err.message : "Failed to add member.");
    }
  }

  async function handleReply(reviewId: string) {
    if (!activeStore || !replyDrafts[reviewId]?.trim()) return;
    await apiRequest(`/stores/${activeStore.id}/reviews/${reviewId}/reply`, {
      method: "POST",
      auth: true,
      body: JSON.stringify({ owner_reply: replyDrafts[reviewId].trim() }),
    });
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: "" }));
    await qc.invalidateQueries({ queryKey: ["store-reviews-dash", activeStore.id] });
    flash(isBn ? "উত্তর পাঠানো হয়েছে।" : "Reply posted.");
  }

  async function handleUpdateStore(e: FormEvent) {
    e.preventDefault();
    if (!activeStore) return;
    await apiRequest(`/stores/${activeStore.id}`, {
      method: "PATCH",
      auth: true,
      body: JSON.stringify({
        name: eName.trim(),
        description: eDesc.trim() || null,
        address: eAddr.trim() || null,
        contact_phone: ePhone.trim() || null,
        website_url: eWeb.trim() || null,
      }),
    });
    await qc.invalidateQueries({ queryKey: ["my-stores"] });
    flash(isBn ? "স্টোরের তথ্য আপডেট হয়েছে।" : "Store settings updated.");
  }

  const showCreateForm = creating || (!storesQuery.isLoading && stores.length === 0);
  const an = analyticsQuery.data?.data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Store className="h-6 w-6 text-emerald-600" />
            {isBn ? "স্টোর ও ডিলার ড্যাশবোর্ড" : "Store Owner & Dealer Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isBn ? "লিড, শাখা, টিম মেম্বার, রিভিউ এবং স্টোর সেটিংস পরিচালনা করুন।" : "Manage leads, branches, team roles, reviews, and storefront branding."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {stores.length > 1 && (
            <select
              value={activeStore?.id || ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          )}
          {activeStore && (
            <Link
              href={`/store/${activeStore.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {isBn ? "স্টোর দেখুন" : "View Storefront"}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            {isBn ? "নতুন স্টোর" : "New Store"}
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {showCreateForm ? (
        <form onSubmit={handleCreateStore} className="surface-card mx-auto max-w-xl space-y-4 rounded-2xl p-6">
          <h2 className="text-lg font-bold">{isBn ? "আপনার বিজনেস স্টোর তৈরি করুন" : "Create Your Business Store"}</h2>
          <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder={isBn ? "স্টোরের নাম *" : "Store Name *"} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
          <select value={cType} onChange={(e) => setCType(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900">
            <option value="electronics_shop">Electronics Shop</option>
            <option value="car_dealer">Car Dealer</option>
            <option value="property_agency">Property Agency</option>
            <option value="recruiter">Recruiter</option>
            <option value="service_provider">Service Provider</option>
            <option value="general">General Store</option>
          </select>
          <textarea rows={3} value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder={isBn ? "বিবরণ" : "Description"} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
          <input value={cAddr} onChange={(e) => setCAddr(e.target.value)} placeholder={isBn ? "ঠিকানা" : "Address"} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
          <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder={isBn ? "ফোন নম্বর" : "Contact Phone"} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1 rounded-xl py-2.5 text-sm font-semibold">
              {isBn ? "স্টোর তৈরি করুন" : "Create Store"}
            </button>
            {stores.length > 0 && (
              <button type="button" onClick={() => setCreating(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700">
                {isBn ? "বাতিল" : "Cancel"}
              </button>
            )}
          </div>
        </form>
      ) : activeStore ? (
        <>
          <div className="mb-4 flex items-center gap-2 text-lg font-bold">
            <span>{activeStore.name}</span>
            {activeStore.is_verified && <BadgeCheck className="h-5 w-5 text-emerald-600" />}
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {activeStore.business_type.replace(/_/g, " ")}
            </span>
          </div>

          {/* Analytics KPIs */}
          <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: isBn ? "সক্রিয় বিজ্ঞাপন" : "Active Ads", value: an?.active_ads ?? 0 },
              { label: isBn ? "মোট ভিউ" : "Total Views", value: an?.total_views ?? 0 },
              { label: isBn ? "মোট লিড" : "Total Leads", value: an?.total_leads ?? 0 },
              { label: isBn ? "ফলোয়ার" : "Followers", value: an?.followers_count ?? activeStore.followers_count },
              { label: isBn ? "বিক্রি হয়েছে" : "Sold Ads", value: an?.sold_ads ?? 0 },
              { label: isBn ? "ফোন রিভিল" : "Phone Reveals", value: an?.total_phone_reveals ?? 0 },
              { label: isBn ? "রেটিং" : "Avg Rating", value: (an?.rating_avg ?? activeStore.rating_avg).toFixed(1) },
              { label: isBn ? "রিভিউ" : "Reviews", value: an?.reviews_count ?? activeStore.reviews_count },
            ].map((kpi) => (
              <div key={kpi.label} className="surface-card rounded-2xl p-4">
                <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
                <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="mb-5 flex gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800">
            {(
              [
                { id: "leads", label: isBn ? "লিড ও ইনকোয়ারি" : "Leads", icon: MessageSquare },
                { id: "branches", label: isBn ? "শাখাসমূহ" : "Branches", icon: Building2 },
                { id: "team", label: isBn ? "টিম ও রোল" : "Team", icon: Users },
                { id: "reviews", label: isBn ? "রিভিউ ও উত্তর" : "Reviews", icon: Star },
                { id: "settings", label: isBn ? "সেটিংস" : "Settings", icon: Store },
              ] as const
            ).map((tItem) => {
              const Icon = tItem.icon;
              return (
                <button
                  key={tItem.id}
                  type="button"
                  onClick={() => setTab(tItem.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                    tab === tItem.id
                      ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                      : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tItem.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panels */}
          {tab === "leads" && (
            <div className="surface-card overflow-x-auto rounded-2xl p-5">
              {(leadsQuery.data?.data ?? []).length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  {isBn ? "এখনো কোনো ইনকোয়ারি আসেনি।" : "No buyer inquiries yet."}
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Phone</th>
                      <th className="py-2 pr-3">Message</th>
                      <th className="py-2 pr-3">Source</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(leadsQuery.data?.data ?? []).map((lead) => (
                      <tr key={lead.id} className="border-b border-slate-100 dark:border-slate-800/60">
                        <td className="py-2.5 pr-3 font-semibold">{lead.name}</td>
                        <td className="py-2.5 pr-3">{lead.phone}</td>
                        <td className="max-w-xs py-2.5 pr-3 text-slate-600 dark:text-slate-300">{lead.message}</td>
                        <td className="py-2.5 pr-3 capitalize">{lead.source}</td>
                        <td className="py-2.5">
                          <select
                            value={lead.status}
                            onChange={(e) => handleLeadStatus(lead.id, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="new">new</option>
                            <option value="contacted">contacted</option>
                            <option value="converted">converted</option>
                            <option value="closed">closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === "branches" && (
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
              <div className="space-y-3">
                {(detailQuery.data?.data?.branches ?? []).map((br) => (
                  <div key={br.id} className="surface-card rounded-2xl p-4">
                    <div className="font-bold">{br.name}</div>
                    <div className="text-xs text-slate-500">{br.address}</div>
                    {br.phone && <div className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">{br.phone}</div>}
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddBranch} className="surface-card h-fit space-y-3 rounded-2xl p-5">
                <h3 className="font-bold">{isBn ? "নতুন শাখা যোগ করুন" : "Add Branch"}</h3>
                <input required value={bName} onChange={(e) => setBName(e.target.value)} placeholder="Branch Name" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <input required value={bAddr} onChange={(e) => setBAddr(e.target.value)} placeholder="Full Address" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <input value={bPhone} onChange={(e) => setBPhone(e.target.value)} placeholder="Phone (optional)" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <button type="submit" className="btn-primary w-full rounded-xl py-2 text-sm font-semibold">Add Branch</button>
              </form>
            </div>
          )}

          {tab === "team" && (
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
              <div className="surface-card rounded-2xl p-5">
                <div className="space-y-2 text-xs">
                  {(membersQuery.data?.data ?? []).map((m) => (
                    <div key={m.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                      <span className="font-mono">{m.user_id}</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {m.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <form onSubmit={handleAddMember} className="surface-card h-fit space-y-3 rounded-2xl p-5">
                <h3 className="font-bold">{isBn ? "টিম মেম্বার যোগ করুন" : "Add Team Member"}</h3>
                <input required value={mUserId} onChange={(e) => setMUserId(e.target.value)} placeholder="User UUID" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <select value={mRole} onChange={(e) => setMRole(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
                  <option value="manager">manager</option>
                  <option value="sales_agent">sales_agent</option>
                  <option value="inventory_editor">inventory_editor</option>
                </select>
                <button type="submit" className="btn-primary w-full rounded-xl py-2 text-sm font-semibold">Add Member</button>
              </form>
            </div>
          )}

          {tab === "reviews" && (
            <div className="space-y-4">
              {(reviewsQuery.data?.data ?? []).length === 0 ? (
                <div className="surface-card rounded-2xl p-8 text-center text-sm text-slate-500">
                  {isBn ? "এখনো কোনো রিভিউ নেই।" : "No reviews yet."}
                </div>
              ) : (
                (reviewsQuery.data?.data ?? []).map((rev) => (
                  <div key={rev.id} className="surface-card rounded-2xl p-5">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                      ))}
                    </div>
                    {rev.comment && <p className="mt-2 text-sm">{rev.comment}</p>}
                    {rev.owner_reply ? (
                      <div className="mt-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800">{rev.owner_reply}</div>
                    ) : (
                      <div className="mt-3 flex gap-2">
                        <input
                          value={replyDrafts[rev.id] || ""}
                          onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))}
                          placeholder={isBn ? "উত্তর লিখুন..." : "Write a reply..."}
                          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button type="button" onClick={() => handleReply(rev.id)} className="btn-primary rounded-xl px-3.5 py-1.5 text-xs font-semibold">
                          Reply
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "settings" && (
            <form onSubmit={handleUpdateStore} className="surface-card max-w-xl space-y-3 rounded-2xl p-6">
              <input required value={eName} onChange={(e) => setEName(e.target.value)} placeholder="Store Name" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
              <textarea rows={3} value={eDesc} onChange={(e) => setEDesc(e.target.value)} placeholder="Description" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
              <input value={eAddr} onChange={(e) => setEAddr(e.target.value)} placeholder="Address" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
              <input value={ePhone} onChange={(e) => setEPhone(e.target.value)} placeholder="Contact Phone" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
              <input value={eWeb} onChange={(e) => setEWeb(e.target.value)} placeholder="Website URL" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900" />
              <button type="submit" className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold">
                {isBn ? "সংরক্ষণ করুন" : "Save Changes"}
              </button>
            </form>
          )}
        </>
      ) : null}
    </div>
  );
}
