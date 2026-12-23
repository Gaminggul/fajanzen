import { SERVICES_SEO } from "@/lib/site";
import { isLocale } from "@/lib/locale";
import { generateOGImage, size } from "@/lib/og";

export const runtime = "nodejs";

export { size };

export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: value } = await params;
  const locale = isLocale(value) ? value : "en";
  return generateOGImage(SERVICES_SEO[locale].title);
}
