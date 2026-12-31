import { setRequestLocale } from "next-intl/server";
import { StoresDirectoryClient } from "@/components/stores/StoresDirectoryClient";

export default async function StoresPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <StoresDirectoryClient />;
}
