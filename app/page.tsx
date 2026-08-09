import { redirect } from "next/navigation";
import { resolveLocale } from "@/lib/resolveLocale";

export default async function Page() {
  const locale = await resolveLocale();
  redirect(`/${locale}`);
}
