"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";

interface FaqItem {
  qEn: string;
  aEn: string;
  qBn: string;
  aBn: string;
}

const FAQS: FaqItem[] = [
  {
    qEn: "How can I register on AponBazar?",
    aEn: "Enter your full name, Gmail address, Bangladesh phone number, and password, then verify the 6-digit OTP sent to your phone. You can also sign in with Google and verify your phone number in the next step.",
    qBn: "আপন বাজারে কীভাবে নিবন্ধন করব?",
    aBn: "আপনার নাম, জিমেইল, বাংলাদেশি মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে ফোনে পাঠানো ৬ ডিজিটের OTP যাচাই করলেই অ্যাকাউন্ট তৈরি হয়ে যাবে। Google দিয়ে প্রথমবার সাইন ইন করলে পরের ধাপে মোবাইল নম্বর OTP দিয়ে ভেরিফাই করতে হবে।",
  },
  {
    qEn: "How can I post a free advertisement?",
    aEn: "Click 'Post Free Ad' in the header, choose the right category and location, upload clear photos, add a fair price and description, then publish. Most listings go live immediately after automated checks.",
    qBn: "কীভাবে ফ্রি বিজ্ঞাপন পোস্ট করব?",
    aBn: "উপরের 'বিজ্ঞাপন দিন' বাটনে ক্লিক করে ক্যাটাগরি ও লোকেশন নির্বাচন করুন, পরিষ্কার ছবি, দাম ও বিবরণ দিয়ে প্রকাশ করুন।",
  },
  {
    qEn: "How do AI Search and Image Search work?",
    aEn: "Type naturally in Bengali or English using Hybrid AI search, or click the camera icon on the search page to upload a product photo and find visually similar listings instantly.",
    qBn: "AI সার্চ ও ছবি দিয়ে সার্চ কীভাবে কাজ করে?",
    aBn: "বাংলা বা ইংরেজিতে স্বাভাবিকভাবে লিখে হাইব্রিড AI সার্চ করুন অথবা সার্চ পেজের ক্যামেরা আইকনে ছবি আপলোড করে অনুরূপ পণ্য খুঁজে নিন।",
  },
  {
    qEn: "How can I chat safely and negotiate a price?",
    aEn: "Open any listing and click 'Chat with Seller' to message in real time and send structured price offers. Always inspect items in person before making any payment.",
    qBn: "নিরাপদে চ্যাট ও দাম আলোচনা কীভাবে করব?",
    aBn: "যেকোনো বিজ্ঞাপনে গিয়ে 'Chat with Seller' বাটনে ক্লিক করে সরাসরি বার্তা ও অফার পাঠান। পণ্য সরাসরি দেখে যাচাই না করে কখনো অগ্রিম টাকা দেবেন না।",
  },
  {
    qEn: "Can businesses open a storefront or dealer page?",
    aEn: "Yes! From your Dashboard go to 'My Store' to create a custom storefront URL, add multiple branches, invite team members with roles, manage buyer leads, and reply to reviews.",
    qBn: "ব্যবসায়িক প্রতিষ্ঠান কি নিজস্ব স্টোর খুলতে পারবে?",
    aBn: "হ্যাঁ! ড্যাশবোর্ড থেকে 'আমার স্টোর'-এ গিয়ে কাস্টম স্টোর লিংক, একাধিক শাখা, টিম মেম্বার, কাস্টমার লিড ও রিভিউ পরিচালনা করতে পারবেন।",
  },
  {
    qEn: "How do I report a suspicious ad or user?",
    aEn: "Every listing detail page and chat conversation has a 'Report' button. Reports go directly to our human moderation queue — AI flags assist moderators without auto-banning unfairly.",
    qBn: "সন্দেহজনক বিজ্ঞাপন বা ব্যবহারকারী কীভাবে রিপোর্ট করব?",
    aBn: "প্রতিটি বিজ্ঞাপন ও চ্যাটেই 'Report' বাটন আছে। রিপোর্ট সরাসরি আমাদের মডারেশন টিমের কাছে যায় এবং যাচাইয়ের পর প্রয়োজনীয় ব্যবস্থা নেওয়া হয়।",
  },
];

export function FaqSection() {
  const locale = useLocale();
  const isBn = locale === "bn";
  const [openIndex, setOpenIndex] = useState<number>(0);
  const [showAll, setShowAll] = useState(false);

  const visibleFaqs = showAll ? FAQS : FAQS.slice(0, 6);

  return (
    <section className="mx-auto max-w-3xl px-4 py-14">
      <h2 className="mb-8 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        {isBn ? "সচরাচর জিজ্ঞাসিত প্রশ্ন" : "Frequently asked question"}
      </h2>

      <div className="space-y-3">
        {visibleFaqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-emerald-100/70 bg-[#f3f8f5] transition dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:text-emerald-700 dark:text-white dark:hover:text-emerald-400"
              >
                <span>{isBn ? item.qBn : item.qEn}</span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                  {isBn ? item.aBn : item.aEn}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-7 flex justify-center">
        <button
          type="button"
          onClick={() => {
            setShowAll((v) => !v);
            if (!showAll) setOpenIndex(0);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500 bg-white px-5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-emerald-600 dark:hover:text-white"
        >
          <span>{isBn ? "সব প্রশ্ন দেখুন" : "See All FAQ"}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
