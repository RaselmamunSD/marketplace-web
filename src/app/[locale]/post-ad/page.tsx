"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Star, Trash2, UploadCloud } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { apiRequest } from "@/lib/api";
import { pickLocaleName, resolveMediaUrl } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import type { CategoryAttribute, CategoryItem, ListingItem, LocationItem, MediaAsset } from "@/types/api";

export default function PostAdPage() {
  const locale = useLocale();
  const t = useTranslations("postAd");
  const tl = useTranslations("listing");
  const router = useRouter();
  const { user, hydrated } = useAuthStore();

  const [categoryId, setCategoryId] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priceType, setPriceType] = useState<"fixed" | "negotiable" | "contact">("negotiable");
  const [priceBdt, setPriceBdt] = useState("");
  const [condition, setCondition] = useState<"new" | "used" | "refurbished">("used");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);
  const [showPhone, setShowPhone] = useState(true);
  const [contactPhone, setContactPhone] = useState("");
  const [attrs, setAttrs] = useState<Record<string, unknown>>({});

  // Cascading Bangladesh locations
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");
  const [areaId, setAreaId] = useState("");

  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [upazilas, setUpazilas] = useState<LocationItem[]>([]);
  const [areas, setAreas] = useState<LocationItem[]>([]);

  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const catsQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiRequest<CategoryItem[]>("/categories"),
  });

  const divsQuery = useQuery({
    queryKey: ["divisions"],
    queryFn: () => apiRequest<LocationItem[]>("/locations/divisions"),
  });

  const attrsQuery = useQuery({
    queryKey: ["category-attrs", categorySlug],
    enabled: Boolean(categorySlug),
    queryFn: () =>
      apiRequest<{ category: CategoryItem; attributes: CategoryAttribute[] }>(
        `/categories/${categorySlug}/attributes`
      ),
  });

  useEffect(() => {
    if (!divisionId) {
      setDistricts([]);
      setDistrictId("");
      return;
    }
    apiRequest<LocationItem[]>(`/locations/divisions/${divisionId}/districts`).then((r) =>
      setDistricts(r.data)
    );
  }, [divisionId]);

  useEffect(() => {
    if (!districtId) {
      setUpazilas([]);
      setUpazilaId("");
      return;
    }
    apiRequest<LocationItem[]>(`/locations/districts/${districtId}/upazilas`).then((r) =>
      setUpazilas(r.data)
    );
  }, [districtId]);

  useEffect(() => {
    if (!upazilaId) {
      setAreas([]);
      setAreaId("");
      return;
    }
    apiRequest<LocationItem[]>(`/locations/upazilas/${upazilaId}/areas`).then((r) =>
      setAreas(r.data)
    );
  }, [upazilaId]);

  async function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await apiRequest<MediaAsset>("/media/upload", {
          method: "POST",
          auth: true,
          body: fd,
        });
        setMedia((prev) => [...prev, res.data]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function makeCover(index: number) {
    setMedia((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(index, 1);
      return [picked, ...copy];
    });
  }

  async function removeImage(asset: MediaAsset) {
    await apiRequest(`/media/${asset.id}`, { method: "DELETE", auth: true }).catch(() => null);
    setMedia((prev) => prev.filter((m) => m.id !== asset.id));
  }

  async function submitAd(publish: boolean) {
    setError(null);
    if (!categoryId || !areaId) {
      setError(locale === "bn" ? "ক্যাটাগরি এবং এলাকা নির্বাচন করুন।" : "Please select a category and area.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<ListingItem>("/listings", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          category_id: categoryId,
          title,
          description,
          price_type: priceType,
          price_bdt: priceType === "contact" ? null : Number(priceBdt),
          condition,
          brand: brand || null,
          model: model || null,
          delivery_available: deliveryAvailable,
          show_phone: showPhone,
          contact_phone: contactPhone || null,
          area_id: areaId,
          attributes: attrs,
          media_ids: media.map((m) => m.id),
          submit_for_review: publish,
        }),
      });
      if (publish && res.data.status === "active") {
        router.push(`/item/${res.data.slug}`);
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save advertisement.");
    } finally {
      setSubmitting(false);
    }
  }

  if (hydrated && !user) {
    return (
      <div className="mx-auto flex min-h-[68vh] max-w-md items-center justify-center px-4 py-14">
        <div className="surface-card flex w-full flex-col items-center justify-center rounded-3xl p-8 text-center shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:min-h-[420px] sm:p-10">
          {/* Smooth Animated Lottie-Style Marketplace Illustration (zero-dependency, offline-safe) */}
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
            <svg
              viewBox="0 0 120 120"
              className="relative z-10 h-28 w-28"
              fill="none"
              aria-hidden
            >
              {/* Floating soft shadow */}
              <ellipse cx="60" cy="100" rx="28" ry="6" fill="#15b876" opacity="0.16" />
              {/* Animated floating ad card */}
              <g>
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0; 0 -6; 0 0"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
                <rect x="28" y="24" width="64" height="62" rx="14" fill="#ffffff" stroke="#15b876" strokeWidth="3" />
                <rect x="38" y="34" width="44" height="24" rx="6" fill="#ccf4e3" />
                <circle cx="51" cy="46" r="5" fill="#15b876" opacity="0.7" />
                <path d="M41 56L52 47L61 54L69 44L79 56H41Z" fill="#119d64" opacity="0.6" />
                <rect x="38" y="65" width="32" height="5" rx="2.5" fill="#0f172a" opacity="0.2" />
                <rect x="38" y="74" width="20" height="4" rx="2" fill="#15b876" opacity="0.6" />
                {/* Plus badge */}
                <circle cx="88" cy="28" r="13" fill="#15b876" />
                <path d="M88 22V34M82 28H94" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
              </g>
              {/* Twinkling sparkle */}
              <g>
                <animate attributeName="opacity" values="0.3;1;0.3" dur="1.9s" repeatCount="indefinite" />
                <path d="M22 38L24.5 32L27 38L33 40.5L27 43L24.5 49L22 43L16 40.5L22 38Z" fill="#15b876" />
              </g>
              <g>
                <animate attributeName="opacity" values="1;0.25;1" dur="2.3s" repeatCount="indefinite" />
                <path d="M98 68L99.5 64L101 68L105 69.5L101 71L99.5 75L98 71L94 69.5L98 68Z" fill="#33cf8f" />
              </g>
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            {t("title")}
          </h1>
          <p className="mt-3 max-w-md text-sm text-slate-500 sm:text-base dark:text-slate-400">
            {t("loginRequired")}
          </p>

          <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="btn-primary inline-flex flex-1 min-w-[136px] items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold shadow-sm"
            >
              {locale === "bn" ? "লগইন করুন" : "Log in"}
            </Link>
            <Link
              href="/register"
              className="inline-flex flex-1 min-w-[136px] items-center justify-center rounded-xl border border-emerald-500 px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
            >
              {locale === "bn" ? "নতুন অ্যাকাউন্ট" : "Create Account"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Flatten categories so subcategories are selectable directly
  const flatCategories: CategoryItem[] = [];
  (catsQuery.data?.data ?? []).forEach((c) => {
    flatCategories.push(c);
    (c.children ?? []).forEach((ch) => flatCategories.push(ch));
  });

  const dynamicAttrs = attrsQuery.data?.data?.attributes ?? [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{t("title")}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("subtitle")}</p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="surface-card space-y-6 rounded-2xl p-6 shadow-xs sm:p-8">
        {/* Category */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold">{t("category")}</label>
          <select
            value={categoryId}
            onChange={(e) => {
              const id = e.target.value;
              setCategoryId(id);
              const found = flatCategories.find((c) => c.id === id);
              setCategorySlug(found?.slug || "");
              setAttrs({});
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="">{t("selectCategory")}</option>
            {flatCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.parent_id ? "— " : ""}
                {pickLocaleName(c, locale)}
              </option>
            ))}
          </select>
        </div>

        {/* Images */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold">{t("images")}</label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-900/50">
            <UploadCloud className="mb-2 h-8 w-8 text-emerald-600" />
            <span className="text-sm font-medium">{uploading ? t("uploading") : t("uploadHint")}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={handleFiles}
              className="hidden"
            />
          </label>
          {media.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {media.map((m, idx) => (
                <div key={m.id} className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                  <img src={resolveMediaUrl(m.thumb_url)} alt="" className="aspect-square w-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {t("cover")}
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-slate-950/65 p-1.5">
                    <button type="button" onClick={() => makeCover(idx)} className="text-amber-300" title="Set cover">
                      <Star className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => removeImage(m)} className="text-red-300" title={t("remove")}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Title & Description */}
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">{t("adTitle")}</label>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("adTitlePlaceholder")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">{t("description")}</label>
            <textarea
              required
              minLength={10}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("descriptionPlaceholder")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        </div>

        {/* Dynamic Category Attributes */}
        {dynamicAttrs.length > 0 && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <h2 className="text-sm font-bold">{t("dynamicAttrs")}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {dynamicAttrs.map((attr) => (
                <div key={attr.id}>
                  <label className="mb-1 block text-xs font-semibold">
                    {locale === "bn" ? attr.label_bn : attr.label_en}
                    {attr.is_required ? " *" : ""}
                  </label>
                  {attr.field_type === "select" ? (
                    <select
                      value={String(attrs[attr.code] ?? "")}
                      onChange={(e) => setAttrs((prev) => ({ ...prev, [attr.code]: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option value="">—</option>
                      {attr.options.map((o) => (
                        <option key={o.value} value={o.value}>
                          {locale === "bn" ? o.label_bn : o.label_en}
                        </option>
                      ))}
                    </select>
                  ) : attr.field_type === "number" ? (
                    <input
                      type="number"
                      value={String(attrs[attr.code] ?? "")}
                      onChange={(e) =>
                        setAttrs((prev) => ({
                          ...prev,
                          [attr.code]: e.target.value ? Number(e.target.value) : "",
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  ) : (
                    <input
                      type="text"
                      value={String(attrs[attr.code] ?? "")}
                      onChange={(e) => setAttrs((prev) => ({ ...prev, [attr.code]: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pricing & Condition */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">{t("priceType")}</label>
            <select
              value={priceType}
              onChange={(e) => setPriceType(e.target.value as typeof priceType)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="negotiable">{tl("negotiable")}</option>
              <option value="fixed">{tl("fixed")}</option>
              <option value="contact">{tl("contactForPrice")}</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">{t("priceBdt")}</label>
            <input
              type="number"
              min={0}
              disabled={priceType === "contact"}
              value={priceBdt}
              onChange={(e) => setPriceBdt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">{t("condition")}</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as typeof condition)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="used">{locale === "bn" ? "ব্যবহৃত" : "Used"}</option>
              <option value="new">{locale === "bn" ? "নতুন" : "New"}</option>
              <option value="refurbished">{locale === "bn" ? "রিফার্বিশড" : "Refurbished"}</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">{t("brand")}</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">{t("model")}</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        </div>

        {/* Cascading Location */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold">{t("location")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={divisionId}
              onChange={(e) => setDivisionId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">{t("division")}</option>
              {(divsQuery.data?.data ?? []).map((d) => (
                <option key={d.id} value={d.id}>{pickLocaleName(d, locale)}</option>
              ))}
            </select>
            <select
              value={districtId}
              disabled={!districts.length}
              onChange={(e) => setDistrictId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">{t("district")}</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>{pickLocaleName(d, locale)}</option>
              ))}
            </select>
            <select
              value={upazilaId}
              disabled={!upazilas.length}
              onChange={(e) => setUpazilaId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">{t("upazila")}</option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.id}>{pickLocaleName(u, locale)}</option>
              ))}
            </select>
            <select
              value={areaId}
              disabled={!areas.length}
              onChange={(e) => setAreaId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">{t("area")}</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{pickLocaleName(a, locale)}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Contact & Options */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-6 text-sm font-medium">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={deliveryAvailable}
                onChange={(e) => setDeliveryAvailable(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              {t("delivery")}
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={showPhone}
                onChange={(e) => setShowPhone(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              {t("showPhone")}
            </label>
          </div>
          {showPhone && (
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder={t("contactPhone")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm sm:max-w-xs dark:border-slate-700 dark:bg-slate-900"
            />
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <button
            type="button"
            disabled={submitting || uploading}
            onClick={() => submitAd(false)}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t("saveDraft")}
          </button>
          <button
            type="button"
            disabled={submitting || uploading}
            onClick={() => submitAd(true)}
            className="btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold"
          >
            {submitting ? "..." : t("publishNow")}
          </button>
        </div>
      </div>
    </div>
  );
}
