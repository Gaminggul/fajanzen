import SiteDocument from "./components/SiteDocument";
import Link from "next/link";
import { headers } from "next/headers";
import { DEFAULT_LOCALE, isLocale, LOCALE_HEADER } from "@/lib/locale";

export async function generateMetadata() {
  const locale = await getLocale();
  return {
    title: labels[locale][0],
    metadataBase: new URL("https://fajanzen.de"),
  };
}

async function getLocale() {
  const value = (await headers()).get(LOCALE_HEADER);
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

const labels = {
  de: ["Seite nicht gefunden", "Zur Startseite"],
  en: ["Page not found", "Back to home"],
  ru: ["Страница не найдена", "На главную"],
};

export default async function NotFound() {
  const locale = await getLocale();
  const [title, back] = labels[locale];
  return (
    <SiteDocument lang={locale}>
      <main id="content" tabIndex={-1} className="grid min-h-screen place-content-center gap-6 px-6 text-center">
        <p className="tracking-widest text-emerald-200">404</p>
        <h1 className="font-display text-4xl">{title}</h1>
        <Link href={`/${locale}`} className="text-emerald-200 underline underline-offset-4">
          {back}
        </Link>
      </main>
    </SiteDocument>
  );
}
