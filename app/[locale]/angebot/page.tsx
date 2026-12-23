import { permanentRedirect } from "next/navigation";
import { isLocale } from "@/lib/locale";

type PageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export default async function OfferPage({ params }: PageProps) {
  const { locale } = await params;
  const target = isLocale(locale) ? `/${locale}/services` : "/en/services";
  permanentRedirect(target);
}
