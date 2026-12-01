import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Phone, Users, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitBooking, submitInquiry } from "@/lib/leads.functions";
import { BOOKING_TIMES, bookingSchema, inquirySchema } from "@/lib/validation";
import { useContent } from "@/lib/queries";

type FieldKey = "name" | "email" | "phone" | "company" | "service" | "message" | "consent" | "preferredDate" | "preferredTime" | "notes";
type Errors = Partial<Record<FieldKey, string>>;

function Field({ id, label, error, required, children }: { id: string; label: string; error?: string | undefined; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label} {required ? <span className="text-gold" aria-hidden>*</span> : <span className="text-muted-foreground">(optional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-destructive">{error}</p>}
    </div>
  );
}

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

function Consent({ error }: { error?: string | undefined }) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" name="consent" className="mt-1 size-4 accent-[var(--color-ink)]" aria-invalid={!!error} />
        <span>I agree that Balance and Brand may store and use these details to respond to me, as described in the <Link to="/privacy" className="underline underline-offset-2">privacy policy</Link>.</span>
      </label>
      {error && <p role="alert" className="mt-1.5 text-sm text-destructive">{error}</p>}
    </div>
  );
}

function Success({ title, body, onReset }: { title: string; body: string; onReset: () => void }) {
  return (
    <div role="status" className="fade-up border border-gold/60 bg-card p-10 text-center shadow-soft md:p-14">
      <CheckCircle2 className="mx-auto size-12 text-gold" strokeWidth={1.25} />
      <h2 className="mt-4 text-3xl">{title}</h2>
      <p className="mt-3 text-muted-foreground">{body}</p>
      <Button variant="editorial" className="mt-6" onClick={onReset}>Send another</Button>
    </div>
  );
}

function collectErrors(issues: { path: (string | number)[]; message: string }[]): Errors {
  const e: Record<string, string> = {};
  for (const i of issues) { const k = String(i.path[0]); if (!e[k]) e[k] = i.message; }
  return e as Errors;
}

function useStartedAt() {
  const ref = useRef(Date.now());
  return ref;
}

export function InquiryForm({ defaultService }: { defaultService?: string }) {
  const { services } = useContent();
  const send = useServerFn(submitInquiry);
  const startedAt = useStartedAt();
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const raw = {
      name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), phone: String(fd.get("phone") ?? ""),
      company: String(fd.get("company") ?? ""), service: String(fd.get("service") ?? ""), message: String(fd.get("message") ?? ""),
      consent: fd.get("consent") === "on", website: String(fd.get("website") ?? ""), startedAt: startedAt.current,
    };
    const parsed = inquirySchema.safeParse(raw);
    if (!parsed.success) { setErrors(collectErrors(parsed.error.issues)); return; }
    setErrors({});
    setState("sending");
    try {
      const res = await send({ data: raw });
      if (res.ok) setState("done"); else { setFormError(res.error); setState("idle"); }
    } catch {
      setFormError("Something went wrong. Please check your details and try again."); setState("idle");
    }
  }

  if (state === "done") return <Success title="Thank you." body="Your message has been received. We aim to reply within two business days." onReset={() => { startedAt.current = Date.now(); setState("idle"); }} />;

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-6">
      <Honeypot />
      <div className="grid gap-6 md:grid-cols-2">
        <Field id="name" label="Full name" required error={errors.name}><input id="name" name="name" autoComplete="name" className="field" aria-invalid={!!errors.name} maxLength={100} /></Field>
        <Field id="email" label="Email" required error={errors.email}><input id="email" name="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors.email} maxLength={255} /></Field>
        <Field id="phone" label="Phone" error={errors.phone}><input id="phone" name="phone" type="tel" autoComplete="tel" className="field" aria-invalid={!!errors.phone} maxLength={30} /></Field>
        <Field id="company" label="Business name" error={errors.company}><input id="company" name="company" autoComplete="organization" className="field" maxLength={120} /></Field>
      </div>
      <Field id="service" label="Area of interest" error={errors.service}>
        <select id="service" name="service" className="field" defaultValue={defaultService ?? ""}>
          <option value="">Not sure yet</option>
          {services.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
        </select>
      </Field>
      <Field id="message" label="How can we help?" required error={errors.message}>
        <textarea id="message" name="message" rows={6} className="field" aria-invalid={!!errors.message} maxLength={3000} />
      </Field>
      <Consent error={errors.consent} />
      {formError && <p role="alert" className="border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{formError}</p>}
      <Button type="submit" size="lg" disabled={state === "sending"} className="w-full shadow-soft sm:w-auto sm:justify-self-start">
        {state === "sending" && <Loader2 className="animate-spin" />} Send enquiry
      </Button>
    </form>
  );
}

/** "13:00" → "1:00 pm" for display; the submitted value stays in 24-hour form. */
function formatTime(t: string) {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

function minDate() {
  const d = new Date(); d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function BookingForm() {
  const { services } = useContent();
  const send = useServerFn(submitBooking);
  const startedAt = useStartedAt();
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const raw = {
      name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), phone: String(fd.get("phone") ?? ""),
      service: String(fd.get("service") ?? ""), preferredDate: String(fd.get("preferredDate") ?? ""),
      preferredTime: String(fd.get("preferredTime") ?? "") as (typeof BOOKING_TIMES)[number],
      meetingFormat: String(fd.get("meetingFormat") ?? "virtual") as "virtual",
      notes: String(fd.get("notes") ?? ""), consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""), startedAt: startedAt.current,
    };
    const parsed = bookingSchema.safeParse(raw);
    if (!parsed.success) { setErrors(collectErrors(parsed.error.issues)); return; }
    setErrors({});
    setState("sending");
    try {
      const res = await send({ data: raw });
      if (res.ok) setState("done"); else { setFormError(res.error); setState("idle"); }
    } catch {
      setFormError("Something went wrong. Please check your details and try again."); setState("idle");
    }
  }

  if (state === "done") return <Success title="Request received." body="Your consultation request is pending. We'll confirm the date and time with you by email or phone." onReset={() => { startedAt.current = Date.now(); setState("idle"); }} />;

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-6">
      <Honeypot />
      <div className="grid gap-6 md:grid-cols-2">
        <Field id="b-name" label="Full name" required error={errors.name}><input id="b-name" name="name" autoComplete="name" className="field" aria-invalid={!!errors.name} maxLength={100} /></Field>
        <Field id="b-email" label="Email" required error={errors.email}><input id="b-email" name="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors.email} maxLength={255} /></Field>
        <Field id="b-phone" label="Phone" error={errors.phone}><input id="b-phone" name="phone" type="tel" autoComplete="tel" className="field" maxLength={30} /></Field>
        <Field id="b-service" label="Service" error={errors.service}>
          <select id="b-service" name="service" className="field" defaultValue="">
            <option value="">General consultation</option>
            {services.map((s) => <option key={s.slug} value={s.title}>{s.title}</option>)}
          </select>
        </Field>
        <Field id="b-date" label="Preferred date (weekdays)" required error={errors.preferredDate}><input id="b-date" name="preferredDate" type="date" min={minDate()} className="field" aria-invalid={!!errors.preferredDate} /></Field>
        <Field id="b-time" label="Preferred time (Jamaica time)" required error={errors.preferredTime}>
          <select id="b-time" name="preferredTime" className="field" defaultValue="" aria-invalid={!!errors.preferredTime}>
            <option value="" disabled>Select a time</option>
            {BOOKING_TIMES.map((t) => <option key={t} value={t}>{formatTime(t)}</option>)}
          </select>
        </Field>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Meeting format</legend>
        <div className="grid grid-cols-3 gap-2 text-sm sm:gap-3">
          {([["virtual", "Video call", Video], ["phone", "Phone", Phone], ["in_person", "In person", Users]] as const).map(([v, l, Icon]) => (
            <label key={v} className="relative flex cursor-pointer flex-col items-center gap-2 border border-input bg-card px-2 py-4 text-center transition-colors hover:border-gold has-[:checked]:border-burgundy has-[:checked]:bg-burgundy has-[:checked]:text-ivory has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring">
              <input type="radio" name="meetingFormat" value={v} defaultChecked={v === "virtual"} className="sr-only" />
              <Icon className="size-5" aria-hidden />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="b-notes" label="Anything we should know?" error={errors.notes}><textarea id="b-notes" name="notes" rows={4} className="field" maxLength={2000} /></Field>
      <Consent error={errors.consent} />
      {formError && <p role="alert" className="border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{formError}</p>}
      <Button type="submit" size="lg" disabled={state === "sending"} className="w-full shadow-soft sm:w-auto sm:justify-self-start">
        {state === "sending" && <Loader2 className="animate-spin" />} Request consultation
      </Button>
      <p className="text-xs text-muted-foreground">This is a request, not a confirmed appointment. We’ll confirm availability with you directly.</p>
    </form>
  );
}
