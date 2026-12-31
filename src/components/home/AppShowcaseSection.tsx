"use client";

import { useLocale } from "next-intl";
import {
  Camera,
  CheckCircle2,
  MessageSquare,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
} from "lucide-react";

export function AppShowcaseSection() {
  const locale = useLocale();
  const isBn = locale === "bn";

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-4 lg:grid-cols-3 lg:grid-rows-[auto_auto]">
        {/* Top-Left Card */}
        <div className="relative overflow-hidden rounded-2xl bg-[#f3f7f5] p-6 dark:bg-slate-900">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-emerald-200/40 dark:bg-emerald-900/30"
          />
          <h2 className="relative text-xl font-bold leading-snug text-slate-900 sm:text-2xl dark:text-white">
            {isBn ? (
              <>
                আপন বাজার মোবাইল{" "}
                <span className="mx-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 align-middle text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <Smartphone className="h-4 w-4" />
                </span>{" "}
                অ্যাপ — কেনাবেচা এখন হাতের মুঠোয়!
              </>
            ) : (
              <>
                AponBazar Mobile{" "}
                <span className="mx-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 align-middle text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <Smartphone className="h-4 w-4" />
                </span>{" "}
                App — Buy &amp; Sell, Just a Tap Away!
              </>
            )}
          </h2>
          <p className="relative mt-4 text-xs italic text-slate-600 dark:text-slate-400">
            {isBn
              ? "এক অ্যাপেই বিজ্ঞাপন দিন, চ্যাট করুন ও সেরা ডিল খুঁজে নিন।"
              : "Simplify buying and selling across Bangladesh with our all-in-one marketplace app."}
          </p>
        </div>

        {/* Top-Middle Card */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#f3f7f5] p-6 dark:bg-slate-900">
          <div className="my-2 flex items-center justify-center">
            <div className="relative flex h-24 w-32 items-center justify-center rounded-2xl border border-emerald-200/80 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-800">
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-3.5 w-6 rounded-sm ${
                      i === 4
                        ? "bg-emerald-500"
                        : "bg-emerald-100 dark:bg-slate-700"
                    }`}
                  />
                ))}
              </div>
              <span className="absolute -right-3 -bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
          </div>
          <h3 className="mt-4 text-lg font-medium text-slate-900 dark:text-white">
            {isBn ? (
              <>
                সহজ ও দ্রুত <strong className="font-bold">বিজ্ঞাপন পোস্ট</strong>
              </>
            ) : (
              <>
                Hassle-Free <strong className="font-bold">Ad Posting</strong>
              </>
            )}
          </h3>
        </div>

        {/* Right Tall Column: App Phone Preview + Download Card */}
        <div className="flex flex-col gap-4 lg:row-span-2">
          <div className="flex flex-1 items-end justify-center overflow-hidden rounded-2xl bg-[#f3f7f5] px-6 pt-6 dark:bg-slate-900">
            {/* Clean Phone Frame Mockup (Original AponBazar UI) */}
            <div className="w-full max-w-[240px] rounded-t-[2rem] border-[6px] border-b-0 border-slate-900 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-950">
              <div className="mx-auto mb-2.5 h-1 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-800 dark:text-white">
                <span className="inline-flex items-center gap-1">
                  <span className="flex h-4 w-4 items-center justify-center rounded-md bg-emerald-600 text-white">
                    <Store className="h-2.5 w-2.5" />
                  </span>
                  AponBazar
                </span>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[9px] text-slate-400 dark:border-slate-700 dark:bg-slate-900">
                <Search className="h-2.5 w-2.5" />
                <span>{isBn ? "পণ্য খুঁজুন..." : "Search products..."}</span>
                <Camera className="ml-auto h-2.5 w-2.5 text-emerald-600" />
              </div>
              <div className="mt-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 p-2.5 text-white">
                <div className="text-[9px] font-semibold opacity-90">
                  {isBn ? "সারা বাংলাদেশে" : "All Bangladesh"}
                </div>
                <div className="text-[11px] font-bold leading-tight">
                  {isBn ? "ফ্রি বিজ্ঞাপন দিন" : "Sell faster with AI"}
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-center">
                {[
                  { icon: Smartphone, label: isBn ? "ফোন" : "Phones" },
                  { icon: Store, label: isBn ? "স্টোর" : "Stores" },
                  { icon: Sparkles, label: "AI" },
                  { icon: MessageSquare, label: isBn ? "চ্যাট" : "Chat" },
                ].map((c, idx) => {
                  const Icon = c.icon;
                  return (
                    <div key={idx} className="rounded-lg bg-emerald-50/80 py-1.5 dark:bg-slate-800">
                      <Icon className="mx-auto h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      <div className="mt-0.5 text-[7px] font-medium text-slate-600 dark:text-slate-300">
                        {c.label}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 pb-1">
                <div className="h-12 rounded-lg bg-slate-100 p-1.5 dark:bg-slate-800">
                  <div className="h-5 rounded bg-emerald-100 dark:bg-emerald-950/60" />
                  <div className="mt-1 h-1.5 w-3/4 rounded bg-slate-300 dark:bg-slate-600" />
                </div>
                <div className="h-12 rounded-lg bg-slate-100 p-1.5 dark:bg-slate-800">
                  <div className="h-5 rounded bg-emerald-100 dark:bg-emerald-950/60" />
                  <div className="mt-1 h-1.5 w-2/3 rounded bg-slate-300 dark:bg-slate-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#f3f7f5] p-5 text-center dark:bg-slate-900">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {isBn ? "আজই ডাউনলোড করুন আপন বাজার অ্যাপ!" : "Download the AponBazar Mobile App Today!"}
            </p>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-3 inline-flex items-center gap-2.5 rounded-lg bg-slate-950 px-4 py-2 text-white shadow-xs transition hover:bg-slate-800 dark:border dark:border-slate-700"
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
                <path fill="#00D2FF" d="M3.6 2.3A1.7 1.7 0 0 0 3 3.6v16.8c0 .5.2 1 .6 1.3l.1.1 9.4-9.4v-.2L3.7 2.2l-.1.1Z" />
                <path fill="#00F076" d="m16.2 15.5-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.8 2Z" />
                <path fill="#FFC900" d="m16.3 15.4-3.2-3.2-9.5 9.5c.3.4.9.4 1.6 0l11.1-6.3Z" />
                <path fill="#FF3A44" d="M16.3 8.6 5.2 2.3c-.7-.4-1.3-.3-1.6 0l9.5 9.5 3.2-3.2Z" />
              </svg>
              <span className="text-left leading-tight">
                <span className="block text-[9px] uppercase tracking-wider text-slate-300">
                  GET IT ON
                </span>
                <span className="block text-sm font-semibold">Google Play</span>
              </span>
            </a>
          </div>
        </div>

        {/* Bottom Wide Banner Card (spans 2 columns) */}
        <div className="relative flex flex-col items-center gap-6 overflow-hidden rounded-2xl bg-[#f3f7f5] p-6 sm:flex-row lg:col-span-2 dark:bg-slate-900">
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-emerald-200/35 dark:bg-emerald-900/25"
          />
          {/* Compact tilted phone chat preview */}
          <div className="relative w-36 shrink-0 -rotate-6 rounded-2xl border-4 border-slate-900 bg-white p-2.5 shadow-lg dark:border-slate-700 dark:bg-slate-950">
            <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5 text-[9px] font-bold dark:border-slate-800">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[8px] text-white">
                S
              </span>
              <span>Verified Seller</span>
            </div>
            <div className="mt-2 space-y-1.5 text-[8px]">
              <div className="w-4/5 rounded-lg bg-slate-100 px-2 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {isBn ? "দাম কমানো যাবে?" : "Is the price negotiable?"}
              </div>
              <div className="ml-auto w-4/5 rounded-lg bg-emerald-600 px-2 py-1 text-white">
                {isBn ? "হ্যাঁ, অফার করুন!" : "Yes, send an offer!"}
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Sparkles className="h-2.5 w-2.5" />
                <span>{isBn ? "AI সিমিলার সার্চ" : "AI Match Ready"}</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <h3 className="text-xl font-normal leading-snug text-slate-900 sm:text-2xl dark:text-white">
              {isBn ? (
                <>
                  <strong className="font-bold">আপন বাজার</strong>{" "}
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 align-middle text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Sparkles className="h-4 w-4" />
                  </span>{" "}
                  <strong className="font-bold">AI সার্চ ও চ্যাট</strong> এনে দিচ্ছে স্মার্ট কেনাবেচার অভিজ্ঞতা।
                </>
              ) : (
                <>
                  <strong className="font-bold">AponBazar</strong>{" "}
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 align-middle text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Sparkles className="h-4 w-4" />
                  </span>{" "}
                  <strong className="font-bold">AI Search &amp; Chat</strong> brings smart trading to your hands.
                </>
              )}
            </h3>
            <p className="mt-2.5 text-xs italic text-slate-600 dark:text-slate-400">
              {isBn
                ? "বাংলা-ইংরেজি সিমান্টিক সার্চ, ছবি দিয়ে পণ্য খোঁজা এবং সরাসরি বিক্রেতার সাথে নিরাপদ চ্যাটে কথা বলুন।"
                : "Search in Bengali or English, discover visually similar items by photo, and negotiate directly with verified sellers anytime."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
