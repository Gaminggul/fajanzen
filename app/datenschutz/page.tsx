import { permanentRedirect } from "next/navigation";
import { resolveLocale } from "@/lib/resolveLocale";

export default async function DatenschutzRedirect() {
  const locale = await resolveLocale();
  permanentRedirect(`/${locale}/datenschutz`);
}
