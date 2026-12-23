import { CONTACT_EMAIL, validateContact } from "./contact";

type Result = {
  status: "idle" | "submitted" | "rateLimited" | "invalidInput" | "submitFallback";
  errors?: ReturnType<typeof validateContact>;
  fallback?: string;
};

export async function submitContact(data: FormData): Promise<Result> {
  const name = String(data.get("name") ?? "");
  const email = String(data.get("email") ?? "");
  const message = String(data.get("message") ?? "");
  const company = String(data.get("company") ?? "");
  const errors = validateContact({ name, email, message });
  if (Object.keys(errors).length) return { status: "idle", errors };

  const subject = encodeURIComponent(`Projektanfrage von ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  const fallback = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message, company }),
    });
    if (response.ok) return { status: "submitted" };
    if (response.status === 429) return { status: "rateLimited", fallback };
    if (response.status === 400 || response.status === 413) return { status: "invalidInput", fallback };
  } catch {
    // Network failures use the same manual email option as provider failures.
  }
  return { status: "submitFallback", fallback };
}
