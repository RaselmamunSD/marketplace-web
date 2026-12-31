import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { MessagesClient } from "@/components/chat/MessagesClient";

export default async function MessagesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 text-sm text-slate-500">Loading...</div>}>
      <MessagesClient />
    </Suspense>
  );
}
