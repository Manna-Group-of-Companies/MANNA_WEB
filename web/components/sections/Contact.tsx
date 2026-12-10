"use client";

import { useRef, useState } from "react";
import { COMPANY, INQUIRY_REASONS } from "@/lib/content";
import { useReveal } from "@/lib/useReveal";

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  useReveal(ref);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    setErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (body.fields) setErrors(body.fields);
        setStatus({ kind: "error", message: body.error ?? "Something went wrong. Please call or email us instead." });
        return;
      }
      form.reset();
      setStatus({ kind: "sent" });
    } catch {
      setStatus({ kind: "error", message: "Couldn't reach the server. Please call or email us instead." });
    }
  }

  const field = "w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3.5 text-white placeholder:text-white/35 outline-none transition focus:border-accent focus:bg-white/[0.06]";
  const label = "mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-white/55";
  const err = (k: string) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1.5 text-xs text-red-400">
        {errors[k]}
      </p>
    ) : null;

  return (
    <section id="contact" ref={ref} className="relative z-10 bg-charcoal py-24 md:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <p data-reveal className="eyebrow mb-4">
            Contact
          </p>
          <h2 data-reveal className="font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-white md:text-6xl">
            Give your fleet&apos;s tyres a second life.
          </h2>
          <p data-reveal className="mt-6 max-w-md text-white/65">
            Tell us your sizes, quantities and routes, and we&apos;ll come back with a quote. {COMPANY.responseTime}
          </p>

          <div data-reveal className="mt-10 space-y-6 text-white/80">
            <div>
              <p className={label}>Plant</p>
              <address className="not-italic leading-relaxed">
                {COMPANY.addressLines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <a href={COMPANY.mapsHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-accent">
                Get directions →
              </a>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className={label}>Phone</p>
                <a href={COMPANY.phoneHref} className="text-lg font-semibold text-white hover:text-accent">
                  {COMPANY.phone}
                </a>
              </div>
              <div>
                <p className={label}>Email</p>
                <a href={`mailto:${COMPANY.email}`} className="text-lg font-semibold break-all text-white hover:text-accent">
                  {COMPANY.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <form data-reveal="right" onSubmit={onSubmit} noValidate className="rounded-3xl border border-white/8 bg-[#1b1c20] p-6 md:p-10">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={label}>Name</label>
              <input id="name" name="name" required autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
              {err("name")}
            </div>
            <div>
              <label htmlFor="company" className={label}>Company</label>
              <input id="company" name="company" required autoComplete="organization" className={field} aria-invalid={!!errors.company} aria-describedby={errors.company ? "company-error" : undefined} />
              {err("company")}
            </div>
            <div>
              <label htmlFor="email" className={label}>Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
              {err("email")}
            </div>
            <div>
              <label htmlFor="phone" className={label}>Phone</label>
              <input id="phone" name="phone" type="tel" required autoComplete="tel" className={field} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />
              {err("phone")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reason" className={label}>Reason for inquiry</label>
              <select id="reason" name="reason" defaultValue={INQUIRY_REASONS[0]} className={`${field} appearance-none`}>
                {INQUIRY_REASONS.map((r) => (
                  <option key={r} value={r} className="bg-[#1b1c20]">{r}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className={label}>Requirement details</label>
              <textarea id="message" name="message" required rows={5} placeholder="Tyre sizes, quantities, tread pattern, delivery location…" className={`${field} resize-y`} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} />
              {err("message")}
            </div>
            {/* honeypot: real people never see or fill this */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <button type="submit" disabled={status.kind === "sending"} className="btn-accent justify-center disabled:opacity-60">
              {status.kind === "sending" ? "Sending…" : "Send inquiry"}
            </button>
            <p role="status" aria-live="polite" className="text-sm">
              {status.kind === "sent" && <span className="text-emerald-400">Thanks, we&apos;ve got it. {COMPANY.responseTime}</span>}
              {status.kind === "error" && <span className="text-red-400">{status.message}</span>}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
