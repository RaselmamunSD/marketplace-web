import { useTranslations } from "next-intl";
import { ShieldCheck, Store } from "lucide-react";
import { Link } from "@/i18n/routing";

export function Footer() {
  const t = useTranslations("footer");
  const tb = useTranslations("brand");
  const tn = useTranslations("nav");

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="mb-3 flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600">
              <Store className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold">{tb("name")}</span>
          </div>
          <p className="max-w-md text-sm text-slate-400">{t("about")}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-700/60 bg-emerald-950/60 px-3 py-1 text-xs text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{tb("domain")}</span>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">{t("marketplace")}</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/search" className="hover:text-white">{tn("allAds")}</Link></li>
            <li><Link href="/post-ad" className="hover:text-white">{tn("postAd")}</Link></li>
            <li><Link href="/search?sort=newest" className="hover:text-white">{tn("categories")}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">{t("account")}</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/dashboard" className="hover:text-white">{tn("dashboard")}</Link></li>
            <li><Link href="/dashboard/favorites" className="hover:text-white">{tn("favorites")}</Link></li>
            <li><Link href="/login" className="hover:text-white">{tn("login")}</Link></li>
            <li><Link href="/register" className="hover:text-white">{tn("register")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {tb("name")} — {t("rights")}
      </div>
    </footer>
  );
}
