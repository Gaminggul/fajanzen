import { Resend } from "resend";
import { CONTACT_EMAIL, validateContact } from "@/lib/contact";
import { isRateLimited } from "@/lib/contactLimit";

const maxBytes = 32 * 1024;

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const bytes = new Uint8Array(maxBytes);
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (length + value.length > maxBytes) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, length);
    length += value.length;
  }
  return new TextDecoder().decode(bytes.subarray(0, length));
}

function failure(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const header = process.env.VERCEL ? "x-vercel-forwarded-for" : "x-forwarded-for";
  const ip = request.headers.get(header)?.split(",")[0]?.trim() || "unknown";
  try {
    if (await isRateLimited(ip)) return failure(429, "rate_limited");
  } catch {
    return failure(503, "limit_unavailable");
  }

  let body: unknown;
  try {
    const text = await readBody(request);
    if (text === null) return failure(413, "too_large");
    body = JSON.parse(text);
  } catch {
    return failure(400, "invalid_body");
  }

  const { name, email, message, company } = (body ?? {}) as Record<string, unknown>;
  if (typeof company === "string" && company.trim()) return Response.json({ ok: true });
  if (
    typeof name !== "string" || typeof email !== "string" || typeof message !== "string" ||
    Object.keys(validateContact({ name, email, message })).length
  ) return failure(400, "invalid_input");

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return failure(503, "not_configured");
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio Kontakt <kontakt@fajanzen.de>",
      to: process.env.CONTACT_TO_EMAIL ?? CONTACT_EMAIL,
      replyTo: email.trim(),
      subject: `Projektanfrage von ${name.trim()}`,
      text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
    });
    if (error) return failure(502, "send_failed");
    return Response.json({ ok: true });
  } catch {
    return failure(502, "send_failed");
  }
}
