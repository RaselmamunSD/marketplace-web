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
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="surface-card rounded-2xl p-8">
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="mt-2 text-sm text-slate-500">{t("loginRequired")}</p>
          <Link href="/login" className="btn-primary mt-5 inline-flex rounded-xl px-6 py-2.5 text-sm font-semibold">
            {locale === "bn" ? "লগইন করুন" : "Log in"}
          </Link>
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
