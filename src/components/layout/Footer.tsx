"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  ArrowUp,
  Globe,
  Mail,
  MapPin,
  Phone,
  Store,
} from "lucide-react";
import { Link } from "@/i18n/routing";

export function Footer() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const tb = useTranslations("brand");

  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16 overflow-hidden border-t border-emerald-100/80 bg-[linear-gradient(180deg,#f8fcf9_0%,#eef8f2_100%)] text-slate-700 dark:border-slate-800 dark:bg-none dark:bg-slate-950 dark:text-slate-300">
      {/* Subtle centered mint glow like reference footer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(21,184,118,0.08),transparent_65%)]"
      />

      <div className="relative mx-auto max-w-7xl px-6 pt-14 pb-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Company + Google Play */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "কোম্পানি" : "Company"}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/search" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "আমাদের সম্পর্কে" : "About AponBazar"}
                </Link>
              </li>
              <li>
                <Link href="/stores" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "বিজনেস স্টোর" : "Business Stores"}
                </Link>
              </li>
              <li>
                <Link href="/post-ad" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "ফ্রি বিজ্ঞাপন দিন" : "Post Free Ad"}
                </Link>
              </li>
              <li>
                <Link href="/search?mode=hybrid" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "সাধারণ প্রশ্ন (FAQ)" : "FAQ"}
                </Link>
              </li>
            </ul>

            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-label="Get it on Google Play"
              className="mt-6 inline-flex items-center gap-2.5 rounded-lg bg-slate-950 px-3.5 py-2 text-white shadow-xs transition hover:bg-slate-800 dark:border dark:border-slate-700"
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
                <path fill="#00D2FF" d="M3.6 2.3A1.7 1.7 0 0 0 3 3.6v16.8c0 .5.2 1 .6 1.3l.1.1 9.4-9.4v-.2L3.7 2.2l-.1.1Z" />
                <path fill="#00F076" d="m16.2 15.5-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.8 2Z" />
                <path fill="#FFC900" d="m16.3 15.4-3.2-3.2-9.5 9.5c.3.4.9.4 1.6 0l11.1-6.3Z" />
                <path fill="#FF3A44" d="M16.3 8.6 5.2 2.3c-.7-.4-1.3-.3-1.6 0l9.5 9.5 3.2-3.2Z" />
              </svg>
              <span className="leading-tight">
                <span className="block text-[9px] uppercase tracking-wider text-slate-300">
                  GET IT ON
                </span>
                <span className="block text-sm font-semibold">Google Play</span>
              </span>
            </a>
          </div>

          {/* Column 2: Help */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "সহায়তা" : "Help"}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/search" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "শর্তাবলী" : "Terms & Conditions"}
                </Link>
              </li>
              <li>
                <Link href="/search" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "গোপনীয়তা নীতি" : "Privacy Policy"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard/store" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "পেমেন্ট মাধ্যম" : "Payment Methods"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "নিরাপত্তা ও রিফান্ড নীতি" : "Safety & Refund Policy"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Features */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "ফিচারসমূহ" : "Features"}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/search?mode=hybrid" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "AI স্মার্ট সার্চ" : "AI Smart Search"}
                </Link>
              </li>
              <li>
                <Link href="/search?mode=semantic" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "ছবি দিয়ে পণ্য খুঁজুন" : "Image Similarity Search"}
                </Link>
              </li>
              <li>
                <Link href="/messages" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "সরাসরি চ্যাট ও অফার" : "Live Chat & Offers"}
                </Link>
              </li>
              <li>
                <Link href="/stores" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "ভেরিফায়েড স্টোর ও ডিলার" : "Verified Stores & Dealers"}
                </Link>
              </li>
              <li>
                <Link href="/dashboard/store" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
                  {isBn ? "সেলার ও ডিলার ড্যাশবোর্ড" : "Seller & Dealer Dashboard"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Address, Social & Developed By */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "ঠিকানা ও যোগাযোগ" : "Address"}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {isBn
                    ? "মিরপুর ১০, ঢাকা-১২১৬, বাংলাদেশ"
                    : "Mirpur 10, Dhaka-1216, Bangladesh"}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <a
                  href={`mailto:support@${tb("domain")}`}
                  className="hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  support@{tb("domain")}
                </a>
              </li>
            </ul>

            <h4 className="mt-5 mb-2.5 text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "সোশ্যাল মিডিয়া" : "Social Media Link"}
            </h4>
            <div className="flex items-center gap-2.5">
              <a
                href={`https://${tb("domain")}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white dark:text-emerald-400"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href={`https://${tb("domain")}`}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white dark:text-emerald-400"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href={`https://${tb("domain")}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Website"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white dark:text-emerald-400"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>

            <h4 className="mt-5 mb-2 text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? "ডেভেলপড বাই" : "Developed By"}
            </h4>
            <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Store className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold leading-tight">
                {tb("name")}
                <span className="block font-normal text-slate-500 dark:text-slate-400">
                  Technologies
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row + Scroll-to-Top Button */}
        <div className="relative mt-10 flex items-center justify-center border-t border-emerald-100/80 pt-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>
            Copyright © {year} {tb("name")}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={isBn ? "উপরে যান" : "Scroll to top"}
            className="absolute left-0 -top-5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-emerald-500 bg-white text-emerald-500 shadow-sm transition hover:bg-emerald-500 hover:text-white active:scale-95 active:bg-emerald-600 active:text-white dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-emerald-500 dark:hover:text-white"
          >
            <ArrowUp className="h-4 w-4 stroke-[2.2]" />
          </button>
        </div>
      </div>
    </footer>
  );
}
