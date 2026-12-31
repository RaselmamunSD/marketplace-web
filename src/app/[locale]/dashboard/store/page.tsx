import { setRequestLocale } from "next-intl/server";
import { StoreDashboardClient } from "@/components/stores/StoreDashboardClient";

export default async function StoreDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <StoreDashboardClient />;
}
