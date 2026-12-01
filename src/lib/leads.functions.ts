import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { bookingSchema, inquirySchema, MIN_FILL_MS } from "./validation";

type Result = { ok: true } | { ok: false; error: string };

async function clientFingerprint(): Promise<string> {
  const ip =
    getRequestHeader("cf-connecting-ip") ??
    getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const salt = process.env["SUPABASE_URL"] ?? "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

async function guard(kind: string, startedAt: number, website: string | undefined) {
  // Honeypot / too-fast submissions: pretend success so bots learn nothing.
  if (website || Date.now() - startedAt < MIN_FILL_MS) return { silent: true as const };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const fp = await clientFingerprint();
  const [{ data: perHour }, { data: perDay }] = await Promise.all([
    supabaseAdmin.rpc("check_rate_limit", { _key: `${kind}:h:${fp}`, _max: 5, _window_seconds: 3600 }),
    supabaseAdmin.rpc("check_rate_limit", { _key: `${kind}:d:${fp}`, _max: 15, _window_seconds: 86400 }),
  ]);
  if (perHour === false || perDay === false) return { limited: true as const };
  return { supabaseAdmin, fp };
}

export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inquirySchema.parse(input))
  .handler(async ({ data }): Promise<Result> => {
    const g = await guard("inquiry", data.startedAt, data.website);
    if ("silent" in g) return { ok: true };
    if ("limited" in g) return { ok: false, error: "Too many submissions. Please try again later." };
    const { error } = await g.supabaseAdmin.from("inquiries").insert({
      name: data.name, email: data.email, phone: data.phone ?? null, company: data.company ?? null,
      service: data.service ?? null, message: data.message, ip_hash: g.fp,
    });
    if (error) {
      console.error("inquiry insert failed", error.code);
      return { ok: false, error: "We couldn't send your message. Please try again." };
    }
    return { ok: true };
  });

export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => bookingSchema.parse(input))
  .handler(async ({ data }): Promise<Result> => {
    const g = await guard("booking", data.startedAt, data.website);
    if ("silent" in g) return { ok: true };
    if ("limited" in g) return { ok: false, error: "Too many requests. Please try again later." };
    const { error } = await g.supabaseAdmin.from("bookings").insert({
      name: data.name, email: data.email, phone: data.phone ?? null, service: data.service ?? null,
      preferred_date: data.preferredDate, preferred_time: data.preferredTime,
      meeting_format: data.meetingFormat, notes: data.notes ?? null, ip_hash: g.fp,
    });
    if (error) {
      console.error("booking insert failed", error.code);
      return { ok: false, error: "We couldn't submit your request. Please try again." };
    }
    return { ok: true };
  });
