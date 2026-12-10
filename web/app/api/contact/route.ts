import { NextResponse } from "next/server";
import { INQUIRY_REASONS } from "@/lib/content";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS = { name: 120, company: 160, email: 254, phone: 40, message: 4000 };

type Enquiry = {
  name: string;
  company: string;
  email: string;
  phone: string;
  reason: string;
  message: string;
};

function validate(body: unknown): { ok: true; data: Enquiry } | { ok: false; fields: Record<string, string> } {
  const fields: Record<string, string> = {};
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const str = (k: keyof typeof LIMITS | "reason") => (typeof b[k] === "string" ? (b[k] as string).trim() : "");

  const data: Enquiry = {
    name: str("name"),
    company: str("company"),
    email: str("email").toLowerCase(),
    phone: str("phone"),
    reason: str("reason"),
    message: str("message"),
  };

  (Object.keys(LIMITS) as (keyof typeof LIMITS)[]).forEach((k) => {
    if (!data[k]) fields[k] = "Required";
    else if (data[k].length > LIMITS[k]) fields[k] = "Too long";
  });
  if (data.email && !fields.email && !EMAIL_RE.test(data.email)) fields.email = "Enter a valid email address";
  if (data.phone && !fields.phone && !/^[+()\d\s-]{6,}$/.test(data.phone)) fields.phone = "Enter a valid phone number";
  if (!(INQUIRY_REASONS as readonly string[]).includes(data.reason)) data.reason = INQUIRY_REASONS[0];

  return Object.keys(fields).length ? { ok: false, fields } : { ok: true, data };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON" }, { status: 400 });
  }

  // Honeypot filled → pretend success, store nothing.
  if (typeof (body as Record<string, unknown>)?.website === "string" && (body as Record<string, string>).website) {
    return NextResponse.json({ ok: true });
  }

  const result = validate(body);
  if (!result.ok) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields: result.fields }, { status: 422 });
  }
  const enquiry = { ...result.data, receivedAt: new Date().toISOString(), source: "3d-site" };

  try {
    if (process.env.CONTACT_WEBHOOK_URL) {
      const r = await fetch(process.env.CONTACT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
      });
      if (!r.ok) throw new Error(`webhook ${r.status}`);
      return NextResponse.json({ ok: true });
    }

    if (process.env.LEADS_API_URL) {
      // The existing Express API (../server) appends this to server/data/leads.jsonl.
      const { email, reason, ...rest } = enquiry;
      const r = await fetch(new URL("/api/leads", process.env.LEADS_API_URL), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "3d-site-contact",
          details: { name: rest.name, company: rest.company, phone: rest.phone, reason, message: rest.message },
        }),
      });
      if (!r.ok) throw new Error(`leads api ${r.status}: ${(await r.text()).slice(0, 300)}`);
      return NextResponse.json({ ok: true });
    }

    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] no CONTACT_WEBHOOK_URL / LEADS_API_URL set; enquiry:", enquiry);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { error: "The form isn't connected yet. Please call or email us directly." },
      { status: 503 },
    );
  } catch (e) {
    console.error("[contact] delivery failed", e, enquiry);
    return NextResponse.json({ error: "We couldn't send that just now. Please call or email us." }, { status: 502 });
  }
}
