import { z } from "zod";

const phone = z
  .string()
  .trim()
  .max(30, "Phone number is too long")
  .regex(/^[0-9+()\-\s.]*$/, "Use digits and + ( ) - only")
  .optional()
  .transform((v) => (v ? v : undefined));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be under ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Anti-spam fields shared by public forms. */
const antiSpam = {
  website: z.string().max(0, "Spam detected").optional().default(""), // honeypot
  startedAt: z.number().int().positive(),
  submissionId: z.string().uuid("Please refresh the form"),
};

export const MIN_FILL_MS = 3000;

export const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone,
  company: optionalText(120),
  service: optionalText(120),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more (10+ characters)")
    .max(3000, "Please keep it under 3000 characters"),
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree to the privacy policy" }) }),
  ...antiSpam,
});
export type InquiryInput = z.input<typeof inquirySchema>;

export const BOOKING_TIMES = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"] as const;

export function jamaicaDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Jamaica", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const value = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function bookingDateBounds(now = new Date()) {
  const today = new Date(`${jamaicaDate(now)}T12:00:00Z`);
  const offset = (days: number) => new Date(today.getTime() + days * 86_400_000).toISOString().slice(0, 10);
  return { min: offset(1), max: offset(120) };
}

/** Jamaica's calendar date, strict real dates; tomorrow–120 days, weekdays only. */
export function isBookableDate(iso: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return false;
  const today = new Date(`${jamaicaDate(now)}T12:00:00Z`);
  const diffDays = Math.round((d.getTime() - today.getTime()) / 86_400_000);
  const dow = d.getUTCDay();
  return diffDays >= 1 && diffDays <= 120 && dow !== 0 && dow !== 6;
}

export const bookingSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone,
  service: optionalText(120),
  preferredDate: z.string().refine((v) => isBookableDate(v), "Choose a weekday from tomorrow onward"),
  preferredTime: z.enum(BOOKING_TIMES, { errorMap: () => ({ message: "Choose a time" }) }),
  meetingFormat: z.enum(["virtual", "in_person", "phone"]),
  notes: optionalText(2000),
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree to the privacy policy" }) }),
  ...antiSpam,
});
export type BookingInput = z.input<typeof bookingSchema>;

export function formatJMD(value: number): string {
  return new Intl.NumberFormat("en-JM", { style: "currency", currency: "JMD", maximumFractionDigits: 0 }).format(value);
}

/** Normalise a configured WhatsApp number to wa.me digits, or null if unusable. */
export function whatsappLink(raw: string | null | undefined, text?: string): string | null {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
