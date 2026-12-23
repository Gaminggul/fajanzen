import { notFound } from "next/navigation";
import SiteDocument from "../components/SiteDocument";
import { isLocale, SUPPORTED_LOCALES } from "@/lib/locale";

export { metadata, viewport } from "../components/SiteDocument";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SiteDocument lang={locale}>{children}</SiteDocument>;
}
