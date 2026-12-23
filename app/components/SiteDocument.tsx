import "../globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import type { Metadata, Viewport } from "next";
import { SEO } from "@/lib/site";
import type { Locale } from "@/lib/locale";

const bodyFont = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-body",
  display: "swap",
});

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const DEFAULT_SEO = SEO.en;

export const metadata: Metadata = {
  metadataBase: new URL("https://fajanzen.de"),
  title: {
    default: DEFAULT_SEO.title,
    template: "%s - Noel Janzen",
  },
  description: DEFAULT_SEO.description,
  applicationName: "fajanzen",
  authors: [{ name: "Noel Janzen", url: "https://fajanzen.de" }],
  creator: "Noel Janzen",
  publisher: "Noel Janzen",
  category: "Technology",
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    siteName: "fajanzen",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#050806",
};

export default function SiteDocument({
  children,
  lang,
}: {
  children: React.ReactNode;
  lang: Locale;
}) {
  return (
    <html lang={lang}>
      <body
        className={`${bodyFont.variable} ${displayFont.variable} overflow-x-hidden bg-[#050806] text-slate-100`}
      >
        <a href="#content" className="skip-link">
          {{ de: "Zum Inhalt", en: "Skip to content", ru: "К содержанию" }[lang]}
        </a>
        <div className="w-full">{children}</div>
        {process.env.VERCEL && <Analytics />}
        {process.env.VERCEL && <SpeedInsights />}
      </body>
    </html>
  );
}
