import { permanentRedirect } from "next/navigation";
import { resolveLocale } from "@/lib/resolveLocale";

export default async function ImpressumRedirect() {
  const locale = await resolveLocale();
  permanentRedirect(`/${locale}/impressum`);
}
