"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Store,
  Sun,
  X,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { pickLocaleName } from "@/lib/format";
import { useAuthStore } from "@/store/useAuthStore";
import { useLocationStore } from "@/store/useLocationStore";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { LocationPickerModal } from "./LocationPickerModal";

const MARQUEE_BN = [
  "ভেরিফায়েড সেলার ও বিজনেস স্টোর",
  "ফ্রি বিজ্ঞাপন পোস্ট করুন",
  "বাংলা ও ইংরেজি AI স্মার্ট সার্চ",
  "সরাসরি নিরাপদ চ্যাট ও অফার",
  "সারা বাংলাদেশের ৮ বিভাগে",
];

const MARQUEE_EN = [
  "Verified Sellers & Business Stores",
  "Post Free Ads in Seconds",
  "Bengali & English AI Smart Search",
  "Direct Safe Chat & Price Offers",
  "Across All 8 Divisions of Bangladesh",
];

export function Navbar() {
  const locale = useLocale();
  const isBn = locale === "bn";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const marqueeItems = isBn ? MARQUEE_BN : MARQUEE_EN;
  const navLinks = [
    { href: "/search", label: isBn ? "বিজ্ঞাপনসমূহ" : "Listings" },
    { href: "/stores", label: isBn ? "স্টোর" : "Stores" },
    { href: "/search?mode=hybrid", label: isBn ? "AI সার্চ" : "AI Search" },
  ];

  return (
    <>
      {/* Top Announcement Marquee Strip */}
      <div className="overflow-hidden border-b border-emerald-100/90 bg-emerald-50/90 text-[12px] font-medium text-emerald-950 dark:border-emerald-900/50 dark:bg-slate-900 dark:text-emerald-200">
        <div className="marquee-track py-1.5">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((text, idx) => (
            <span key={idx} className="inline-flex shrink-0 items-center gap-4 px-4 whitespace-nowrap">
              <span>{text}</span>
              <span className="h-1 w-1 rounded-full bg-emerald-500/70" aria-hidden />
            </span>
          ))}
        </div>
      </div>

      {/* Main Clean Navbar -> Floating Pill Card on Scroll */}
      <div
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled ? "px-3 pt-3 sm:px-6" : "px-0 pt-0"
        }`}
      >
        <header
          className={`mx-auto transition-all duration-300 ${
            scrolled
              ? "max-w-6xl rounded-2xl border border-slate-200/90 bg-white/95 shadow-[0_8px_30px_rgb(15,23,42,0.08)] backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-950/90"
              : "max-w-full border-b border-transparent bg-white/95 backdrop-blur-md dark:bg-slate-950/90"
          }`}
        >
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            {/* Left: Brand Logo */}
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-xs">
                <Store className="h-4 w-4" />
              </span>
              <span className="text-lg font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                {tb("name")}
              </span>
            </Link>

            {/* Center: Clean Minimal Navigation Links */}
            <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
              {navLinks.map((item) => {
                const active =
                  item.href === "/stores"
                    ? pathname.startsWith("/stores") || pathname.startsWith("/store/")
                    : pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-sm font-medium transition ${
                      active
                        ? "font-semibold text-emerald-700 dark:text-emerald-400"
                        : "text-slate-700 hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Minimal Auth & CTA Controls */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={switchLocale}
                title="Switch language"
                className="hidden items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{isBn ? "EN" : "বাংলা"}</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="hidden rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Sun className="hidden h-4 w-4 dark:block" />
                <Moon className="block h-4 w-4 dark:hidden" />
              </button>

              {/* Always visible on mobile, tablet & desktop */}
              <NotificationBell />

              <div className="hidden items-center gap-3 lg:flex">
                {user ? (
                  <>
                    <Link
                      href="/messages"
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      title={t("messages")}
                    >
                      <MessageSquare className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/dashboard/favorites"
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      title={t("favorites")}
                    >
                      <Heart className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-slate-800 hover:text-emerald-700 dark:text-slate-100"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span className="max-w-24 truncate">{user.full_name || t("dashboard")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      title={t("logout")}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-slate-800 transition hover:text-emerald-700 dark:text-slate-100 dark:hover:text-emerald-400"
                  >
                    {t("login")}
                  </Link>
                )}
              </div>

              <Link
                href="/post-ad"
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-slate-900 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-white dark:hover:bg-slate-800 dark:hover:text-emerald-400"
              >
                <span>{isBn ? "বিজ্ঞাপন দিন" : "Post Free Ad"}</span>
                <ArrowUpRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </Link>

              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Menu"
                className="rounded-lg border border-slate-200 p-1.5 md:hidden dark:border-slate-700"
              >
                {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {menuOpen && (
            <div className="border-t border-slate-200 bg-white p-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
              <form onSubmit={handleSearch} className="mb-3 flex gap-2">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
                <button type="submit" className="rounded-xl bg-emerald-600 px-3.5 text-white">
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
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <div className="flex items-center gap-2 px-2 py-1">
                  <button
                    type="button"
                    onClick={switchLocale}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold dark:border-slate-700"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {isBn ? "EN" : "বাংলা"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold dark:border-slate-700"
                  >
                    <Sun className="hidden h-3.5 w-3.5 dark:block" />
                    <Moon className="block h-3.5 w-3.5 dark:hidden" />
                    {theme === "dark" ? "Light" : "Dark"}
                  </button>
                </div>
                {user ? (
                  <>
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                      {t("dashboard")}
                    </Link>
                    <Link href="/notifications" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                      {isBn ? "নোটিফিকেশন" : "Notifications"}
                    </Link>
                    <Link href="/dashboard/favorites" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                      {t("favorites")}
                    </Link>
                    <Link href="/messages" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                      {t("messages")}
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
      </div>

      <LocationPickerModal open={locOpen} onClose={() => setLocOpen(false)} />
    </>
  );
}
