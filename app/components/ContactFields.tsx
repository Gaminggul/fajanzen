"use client";

import { useState, type FormEvent } from "react";
import type { limits as contactLimits, validateContact } from "@/lib/contact";
import type { TRANSLATIONS } from "@/lib/site";

export type ContactFormCopy = typeof TRANSLATIONS[keyof typeof TRANSLATIONS]["contact"]["form"];

type Props = {
  copy: ContactFormCopy;
  address: string;
  limits: typeof contactLimits;
};

export default function ContactFields({ copy, address, limits }: Props) {
  const [fallback, setFallback] = useState("");
  const [errors, setErrors] = useState<ReturnType<typeof validateContact>>({});
  const [status, setStatus] = useState<
    "idle" | "sending" | "submitted" | "submitFallback" | "rateLimited" | "invalidInput"
  >("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const { submitContact } = await import("@/lib/submitContact");
      const result = await submitContact(data);
      setErrors(result.errors ?? {});
      setFallback(result.fallback ?? "");
      setStatus(result.status);
    } catch {
      setFallback(`mailto:${address}`);
      setStatus("submitFallback");
    }
  }

  function clearFeedback(e: FormEvent<HTMLFormElement>) {
    const field = (e.target as HTMLInputElement).name as keyof typeof errors;
    if (status !== "idle") setStatus("idle");
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  const inputBase =
    "w-full rounded-xl border bg-black/40 px-4 py-3 text-sm text-slate-200 placeholder-slate-500 outline-none transition focus:border-emerald-200/50";

  return (
    <div>
      {status !== "idle" && status !== "sending" && (
        <p role="status" className={status === "submitted" ? "text-emerald-200" : "text-amber-200"}>
          {copy[status]}
          {status !== "submitted" && (
            <button type="button" className="ml-2 underline" onClick={() => { window.location.href = fallback; }}>
              {copy.writeEmail}
            </button>
          )}
        </p>
      )}
      <form method="post" action="/api/contact" onInput={clearFeedback} onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-2 block text-[0.6rem] uppercase tracking-[0.3em] text-slate-400"
            >
              {copy.nameLabel}
            </label>
            <input
              type="text"
              id="contact-name"
              autoComplete="name"
              maxLength={limits.name}
              readOnly={status === "sending"}
              name="name"
              aria-describedby={errors.name ? "error-name" : undefined}
              aria-invalid={!!errors.name}
              className={`${inputBase} ${errors.name ? "border-red-400/60" : "border-white/10"}`}
            />
            {errors.name && (
              <p id="error-name" role="alert" className="mt-1 text-xs text-red-400">
                {copy[errors.name]}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="contact-email"
              className="mb-2 block text-[0.6rem] uppercase tracking-[0.3em] text-slate-400"
            >
              {copy.emailLabel}
            </label>
            <input
              type="email"
              id="contact-email"
              autoComplete="email"
              maxLength={limits.email}
              readOnly={status === "sending"}
              name="email"
              aria-describedby={errors.email ? "error-email" : undefined}
              aria-invalid={!!errors.email}
              className={`${inputBase} ${errors.email ? "border-red-400/60" : "border-white/10"}`}
            />
            {errors.email && (
              <p id="error-email" role="alert" className="mt-1 text-xs text-red-400">
                {copy[errors.email]}
              </p>
            )}
          </div>
        </div>
        <div>
          <label
            htmlFor="contact-message"
            className="mb-2 block text-[0.6rem] uppercase tracking-[0.3em] text-slate-400"
          >
            {copy.messageLabel}
          </label>
          <textarea
            id="contact-message"
            rows={4}
            maxLength={limits.message}
            readOnly={status === "sending"}
            name="message"
            placeholder={copy.messagePlaceholder}
            aria-describedby={errors.message ? "error-message" : undefined}
            aria-invalid={!!errors.message}
            className={`${inputBase} resize-none ${errors.message ? "border-red-400/60" : "border-white/10"}`}
          />
          {errors.message && (
            <p id="error-message" role="alert" className="mt-1 text-xs text-red-400">
              {copy[errors.message]}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={status === "sending"}
            className="group inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-200/10 px-6 py-2.5 text-xs uppercase tracking-[0.3em] text-emerald-100 transition hover:border-emerald-200 hover:bg-emerald-200/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "sending" ? copy.sendingLabel : copy.submitLabel}
            <span className="text-base transition group-hover:translate-x-1" aria-hidden="true">
              →
            </span>
          </button>
          <span className="text-sm text-slate-400">
            {copy.orDirect}{" "}
            <a
              href={`mailto:${address}`}
              className="text-emerald-200 transition hover:text-amber-200"
            >
              {address}
            </a>
          </span>
        </div>
      </form>
    </div>
  );
}
