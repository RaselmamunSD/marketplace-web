"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import {
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Store,
  Sun,
  X,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { pickLocaleName } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import { useLocationStore } from "@/store/useLocationStore";
import { LocationPickerModal } from "./LocationPickerModal";

export function Navbar() {
  const locale = useLocale();
  const t = useTranslations("nav");
  const tb = useTranslations("brand");
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user, clearAuth } = useAuthStore();
  const { division, district, area } = useLocationStore();

  const [query, setQuery] = useState("");
  const [locOpen, setLocOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const locationLabel = area
    ? pickLocaleName(area, locale)
    : district
      ? pickLocaleName(district, locale)
      : division
        ? pickLocaleName(division, locale)
        : t("selectLocation");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (division) params.set("division_id", division.id);
    if (district) params.set("district_id", district.id);
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  }

  function switchLocale() {
    const nextLocale = locale === "bn" ? "en" : "bn";
    router.replace(pathname, { locale: nextLocale });
  }

  function handleLogout() {
    clearAuth();
    setMenuOpen(false);
    router.push("/");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          {/* Brand Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Store className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {tb("name")}
            </span>
          </Link>

          {/* Location + Search (Desktop) */}
          <div className="hidden flex-1 items-center gap-2 md:flex md:max-w-2xl">
            <button
              type="button"
              onClick={() => setLocOpen(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="max-w-28 truncate">{locationLabel}</span>
            </button>

            <form onSubmit={handleSearch} className="relative flex flex-1">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                aria-label={t("search")}
                className="flex items-center gap-1.5 rounded-r-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={switchLocale}
              title="Switch language"
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{locale === "bn" ? "EN" : "বাংলা"}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Sun className="hidden h-4 w-4 dark:block" />
              <Moon className="block h-4 w-4 dark:hidden" />
            </button>

            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/stores"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Store className="h-4 w-4 text-emerald-600" />
                {locale === "bn" ? "স্টোর" : "Stores"}
              </Link>
              {user ? (
                <>
                  <Link
                    href="/messages"
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    title={t("messages")}
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/dashboard/favorites"
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    title={t("favorites")}
                  >
                    <Heart className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span className="max-w-28 truncate">{user.full_name || t("dashboard")}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title={t("logout")}
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t("login")}
                </Link>
              )}
            </div>

            <Link
              href="/post-ad"
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">{t("postAd")}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
              className="rounded-lg border border-slate-200 p-2 lg:hidden dark:border-slate-700"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white p-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
            <form onSubmit={handleSearch} className="mb-3 flex gap-2 md:hidden">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-3.5 text-white"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            <div className="flex flex-col gap-1 text-sm font-medium">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setLocOpen(true);
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <MapPin className="h-4 w-4 text-emerald-600" />
                {locationLabel}
              </button>
              <Link href="/search" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                {t("allAds")}
              </Link>
              <Link href="/stores" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                {locale === "bn" ? "স্টোর ও ডিলার" : "Stores & Dealers"}
              </Link>
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                    {t("dashboard")}
                  </Link>
                  <Link href="/dashboard/favorites" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                    {t("favorites")}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    {t("logout")}
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                    {t("login")}
                  </Link>
                  <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                    {t("register")}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
      <LocationPickerModal open={locOpen} onClose={() => setLocOpen(false)} />
    </>
  );
}
