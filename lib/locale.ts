export const LOCALE_COOKIE = "site_locale";
export const LOCALE_HEADER = "x-site-locale";
export const SUPPORTED_LOCALES = ["de", "en", "ru"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

const COUNTRY_TO_LOCALE: Record<string, Locale> = {
  AT: "de",
  CH: "de",
  DE: "de",
  LI: "de",
  BY: "ru",
  KZ: "ru",
  KG: "ru",
  RU: "ru",
};

export function isLocale(value?: string | null): value is Locale {
  return value === "de" || value === "en" || value === "ru";
}

export function getLocaleFromCountry(country?: string | null): Locale | null {
  if (!country) {
    return null;
  }

  const key = country.toUpperCase();
  return COUNTRY_TO_LOCALE[key] ?? null;
}

export const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: "de", label: "DE" },
  { value: "en", label: "EN" },
  { value: "ru", label: "RU" },
];

export function handleLocaleChange(
  nextLocale: Locale,
  currentLocale: Locale,
  path: string,
  push: (url: string) => void,
) {
  if (nextLocale === currentLocale) {
    return;
  }
  document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
  push(`/${nextLocale}${path}`);
}

export function getLocaleFromAcceptLanguage(
  header: string | null,
): Locale | null {
  if (!header) {
    return null;
  }

  let best: Locale | null = null;
  let weight = 0;
  for (const entry of header.split(",")) {
    const [tag, quality] = entry.toLowerCase().split(";").map(part => part.trim());
    const locale = tag.split("-")[0];
    const q = quality === undefined ? 1 : Number(quality.replace(/^q=/, ""));
    if (isLocale(locale) && q > weight && q <= 1) {
      best = locale;
      weight = q;
    }
  }
  return best;
}
