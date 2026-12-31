"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MapPin, Navigation, X } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { pickLocaleName } from "@/lib/format";
import { useLocationStore } from "@/store/useLocationStore";
import type { LocationItem } from "@/types/api";

export function LocationPickerModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const { setLocation, clearLocation } = useLocationStore();

  const [divisions, setDivisions] = useState<LocationItem[]>([]);
  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [selectedDiv, setSelectedDiv] = useState<LocationItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setGeoError(null);
    setLoading(true);
    apiRequest<LocationItem[]>("/locations/divisions")
      .then((res) => setDivisions(res.data))
      .catch(() => setDivisions([]))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  async function selectDivision(div: LocationItem) {
    setSelectedDiv(div);
    setLoading(true);
    try {
      const res = await apiRequest<LocationItem[]>(`/locations/divisions/${div.id}/districts`);
      if (res.data.length === 0) {
        setLocation({ division: div });
        onClose();
        return;
      }
      setDistricts(res.data);
    } finally {
      setLoading(false);
    }
  }

  function handleUseGps() {
    if (!navigator.geolocation) {
      setGeoError("Geolocation not supported.");
      return;
    }
    setLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await apiRequest<{
            division: LocationItem | null;
            district: LocationItem | null;
            area: LocationItem;
          }>(`/locations/resolve?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
          setLocation({
            division: res.data.division,
            district: res.data.district,
            area: res.data.area,
          });
          onClose();
        } catch {
          setGeoError("Could not resolve nearest area.");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setGeoError("Location permission denied.");
        setLoading(false);
      }
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="surface-card w-full max-w-md rounded-2xl p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <MapPin className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t("selectLocation")}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tc("close")}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          <Navigation className="h-4 w-4" />
          {locale === "bn" ? "আমার বর্তমান অবস্থান ব্যবহার করুন" : "Use my current location"}
        </button>

        {geoError && <p className="mb-2 text-xs text-red-600 dark:text-red-400">{geoError}</p>}

        <button
          type="button"
          onClick={() => {
            clearLocation();
            onClose();
          }}
          className="mb-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          {t("selectLocation")}
        </button>

        {selectedDiv ? (
          <div>
            <button
              type="button"
              onClick={() => {
                setLocation({ division: selectedDiv });
                onClose();
              }}
              className="mb-2 w-full rounded-lg bg-emerald-600 px-3 py-2 text-left text-sm font-medium text-white"
            >
              {locale === "bn"
                ? `সম্পূর্ণ ${pickLocaleName(selectedDiv, locale)}`
                : `All of ${pickLocaleName(selectedDiv, locale)}`}
            </button>
            <div className="max-h-60 space-y-1 overflow-y-auto">
              {districts.map((dist) => (
                <button
                  key={dist.id}
                  type="button"
                  onClick={() => {
                    setLocation({ division: selectedDiv, district: dist });
                    onClose();
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {pickLocaleName(dist, locale)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSelectedDiv(null)}
              className="mt-2 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              ← {locale === "bn" ? "বিভাগে ফিরে যান" : "Back to divisions"}
            </button>
          </div>
        ) : (
          <div className="max-h-64 space-y-1 overflow-y-auto">
            {loading && <p className="py-4 text-center text-sm text-slate-500">{tc("loading")}</p>}
            {!loading &&
              divisions.map((div) => (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => selectDivision(div)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>{pickLocaleName(div, locale)}</span>
                  <span className="text-xs text-slate-400">→</span>
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
