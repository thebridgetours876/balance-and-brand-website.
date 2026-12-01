import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Role = Database["public"]["Enums"]["app_role"];
const RANK: Record<Role, number> = { owner: 4, admin: 3, editor: 2, viewer: 1 };

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Balance and Brand" },
      { name: "description", content: "Balance and Brand staff dashboard." },
      { property: "og:title", content: "Admin — Balance and Brand" },
      { property: "og:description", content: "Balance and Brand staff dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

function Shell({ children, email }: { children: React.ReactNode; email?: string | undefined }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container-edit flex items-center justify-between py-4">
          <Link to="/" className="font-display text-xl">Balance and Brand <span className="text-sm text-muted-foreground">· Admin</span></Link>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {email && <span className="hidden sm:inline">{email}</span>}
            <Button variant="outline" size="sm" onClick={signOut}><LogOut /> Sign out</Button>
          </div>
        </div>
      </header>
      <main className="container-edit py-10">{children}</main>
    </div>
  );
}

function Admin() {
  const { user } = Route.useRouteContext();
  const role = useQuery({
    queryKey: ["my-role", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
      if (error) throw error;
      return data?.role ?? null;
    },
  });
  const [aal2, setAal2] = useState<boolean | null>(null);

  if (role.isLoading) return <Shell email={user.email}><Loader2 className="animate-spin" /></Shell>;
  if (!role.data) {
    return (
      <Shell email={user.email}>
        <h1 className="text-3xl">No access yet</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Your account is signed in but has not been given a staff role. Ask the owner to invite this email address, then sign out and back in.</p>
      </Shell>
    );
  }
  if (!aal2) return <Shell email={user.email}><MfaGate onReady={() => setAal2(true)} onState={setAal2} /></Shell>;
  return <Shell email={user.email}><Dashboard role={role.data} userId={user.id} /></Shell>;
}

/* ---------- Two-step verification (required for all staff) ---------- */
function MfaGate({ onReady, onState }: { onReady: () => void; onState: (v: boolean) => void }) {
  const [step, setStep] = useState<"checking" | "enroll" | "verify">("checking");
  const [factorId, setFactorId] = useState<string>("");
  const [qr, setQr] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel === "aal2") { onState(true); onReady(); return; }
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const verified = factors?.totp.find((f) => f.status === "verified");
      if (verified) { setFactorId(verified.id); setStep("verify"); return; }
      // Remove stale unverified factors before enrolling a fresh one.
      for (const f of factors?.all ?? []) if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Authenticator ${Date.now()}` });
      if (error || !data) { setErr(error?.message ?? "Could not start setup."); return; }
      setFactorId(data.id); setQr(data.totp.qr_code); setSecret(data.totp.secret); setStep("enroll");
    })();
  }, [onReady, onState]);

  async function verify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    setBusy(true); setErr(null);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    setBusy(false);
    if (error) { setErr("That code didn't work. Try the newest code from your app."); return; }
    onReady();
  }

  if (step === "checking") return err ? <p role="alert" className="text-destructive">{err}</p> : <Loader2 className="animate-spin" />;
  return (
    <div className="max-w-md">
      <h1 className="text-3xl">Two-step verification</h1>
      {step === "enroll" ? (
        <>
          <p className="mt-3 text-muted-foreground">Staff access requires an authenticator app (Google Authenticator, 1Password, Authy). Scan this code, then enter the 6-digit number.</p>
          <img src={qr} alt="Authenticator setup code" className="mt-6 size-48 border border-border bg-card p-2" />
          <p className="mt-3 break-all text-xs text-muted-foreground">Or enter this key manually: <code>{secret}</code></p>
        </>
      ) : <p className="mt-3 text-muted-foreground">Enter the 6-digit code from your authenticator app.</p>}
      <form onSubmit={verify} className="mt-6 flex gap-3">
        <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required className="field" aria-label="6-digit code" />
        <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Verify</Button>
      </form>
      {err && <p role="alert" className="mt-3 text-sm text-destructive">{err}</p>}
    </div>
  );
}

/* ---------- Dashboard ---------- */
function Dashboard({ role, userId }: { role: Role; userId: string }) {
  const can = (r: Role) => RANK[role] >= RANK[r];
  return (
    <>
      <h1 className="text-4xl">Dashboard</h1>
      <p className="mt-2 text-sm text-muted-foreground">Signed in as <strong className="capitalize">{role}</strong>.</p>
      <Tabs defaultValue="inquiries" className="mt-8">
        <TabsList>
          <TabsTrigger value="inquiries">Enquiries</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          {can("editor") && <TabsTrigger value="settings">Contact & WhatsApp</TabsTrigger>}
          {can("owner") && <TabsTrigger value="team">Team</TabsTrigger>}
        </TabsList>
        <TabsContent value="inquiries"><Inquiries canEdit={can("editor")} /></TabsContent>
        <TabsContent value="bookings"><Bookings canEdit={can("editor")} /></TabsContent>
        {can("editor") && <TabsContent value="settings"><Settings /></TabsContent>}
        {can("owner") && <TabsContent value="team"><Team userId={userId} /></TabsContent>}
      </Tabs>
    </>
  );
}

const fmt = (d: string) => new Date(d).toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" });

function Inquiries({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => {
      const { data, error } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error; return data;
    },
  });
  async function setStatus(id: string, status: Database["public"]["Enums"]["request_status"]) {
    const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
    if (error) toast.error("Couldn't update"); else { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["admin-inquiries"] }); }
  }
  if (q.isLoading) return <Loader2 className="mt-6 animate-spin" />;
  if (q.error) return <p role="alert" className="mt-6 text-destructive">Couldn't load enquiries.</p>;
  if (!q.data?.length) return <p className="mt-6 text-muted-foreground">No enquiries yet.</p>;
  return (
    <ul className="mt-6 grid gap-4">
      {q.data.map((r) => (
        <li key={r.id} className="border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">{r.name} {r.company && <span className="text-muted-foreground">· {r.company}</span>}</p>
              <p className="text-sm text-muted-foreground"><a className="underline" href={`mailto:${r.email}`}>{r.email}</a>{r.phone && ` · ${r.phone}`} · {fmt(r.created_at)}</p>
              {r.service && <p className="mt-1 text-sm">Interest: {r.service}</p>}
            </div>
            <select className="field w-auto" value={r.status} disabled={!canEdit} onChange={(e) => setStatus(r.id, e.target.value as typeof r.status)} aria-label="Status">
              {["new", "in_progress", "closed", "spam"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
            </select>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm">{r.message}</p>
        </li>
      ))}
    </ul>
  );
}

function Bookings({ canEdit }: { canEdit: boolean }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-bookings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("bookings").select("*").order("preferred_date", { ascending: true }).limit(200);
      if (error) throw error; return data;
    },
  });
  async function setStatus(id: string, status: Database["public"]["Enums"]["booking_status"]) {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) toast.error("Couldn't update"); else { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["admin-bookings"] }); }
  }
  if (q.isLoading) return <Loader2 className="mt-6 animate-spin" />;
  if (q.error) return <p role="alert" className="mt-6 text-destructive">Couldn't load bookings.</p>;
  if (!q.data?.length) return <p className="mt-6 text-muted-foreground">No booking requests yet.</p>;
  return (
    <ul className="mt-6 grid gap-4">
      {q.data.map((r) => (
        <li key={r.id} className="border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">{r.preferred_date} at {r.preferred_time} <span className="text-muted-foreground">· {r.meeting_format.replace("_", " ")}</span></p>
              <p className="text-sm">{r.name} · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a>{r.phone && ` · ${r.phone}`}</p>
              <p className="text-sm text-muted-foreground">{r.service ?? "General consultation"} · requested {fmt(r.created_at)}</p>
            </div>
            <select className="field w-auto" value={r.status} disabled={!canEdit} onChange={(e) => setStatus(r.id, e.target.value as typeof r.status)} aria-label="Status">
              {["pending", "confirmed", "declined", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          {r.notes && <p className="mt-3 whitespace-pre-wrap text-sm">{r.notes}</p>}
        </li>
      ))}
    </ul>
  );
}

const EDITABLE = ["whatsapp_number", "contact_email", "contact_phone", "location"];

function Settings() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("key, label, value").in("key", EDITABLE);
      if (error) throw error; return data;
    },
  });
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const wa = String(fd.get("whatsapp_number") ?? "").replace(/\D/g, "");
    if (wa && (wa.length < 10 || wa.length > 15)) { toast.error("WhatsApp number must be 10–15 digits, e.g. 1876XXXXXXX"); return; }
    for (const key of EDITABLE) {
      const value = key === "whatsapp_number" ? wa : String(fd.get(key) ?? "").trim().slice(0, 300);
      const { error } = await supabase.from("site_settings").update({ value }).eq("key", key);
      if (error) { toast.error("Couldn't save settings"); return; }
    }
    toast.success("Saved — the public site updates within a minute");
    qc.invalidateQueries();
  }
  if (q.isLoading) return <Loader2 className="mt-6 animate-spin" />;
  return (
    <form onSubmit={save} className="mt-6 grid max-w-xl gap-5">
      {EDITABLE.map((k) => {
        const row = q.data?.find((r) => r.key === k);
        return (
          <div key={k}>
            <label htmlFor={k} className="mb-2 block text-sm font-medium">{row?.label ?? k}</label>
            <input id={k} name={k} defaultValue={row?.value ?? ""} className="field" maxLength={300} />
          </div>
        );
      })}
      <Button type="submit" className="justify-self-start">Save</Button>
    </form>
  );
}

function Team({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const members = useQuery({
    queryKey: ["admin-team"],
    queryFn: async () => {
      const [roles, invites] = await Promise.all([
        supabase.from("user_roles").select("id, user_id, email, role").order("created_at"),
        supabase.from("invitations").select("id, email, role, expires_at").is("accepted_at", null).order("created_at"),
      ]);
      if (roles.error ?? invites.error) throw roles.error ?? invites.error;
      return { roles: roles.data, invites: invites.data };
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-team"] });
  async function invite(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const email = String(fd.get("email") ?? "").trim().toLowerCase();
    const role = String(fd.get("role")) as Exclude<Role, "owner">;
    const { error } = await supabase.from("invitations").insert({ email, role });
    if (error) toast.error(error.code === "23505" ? "That email already has an open invitation" : "Couldn't create invitation");
    else { toast.success("Invitation saved. Ask them to create an account with this email."); form.reset(); refresh(); }
  }
  async function changeRole(id: string, role: Role) {
    const { error } = await supabase.from("user_roles").update({ role }).eq("id", id);
    if (error) toast.error(error.message.includes("last owner") ? "There must always be at least one owner" : "Couldn't change role"); else refresh();
  }
  async function remove(id: string) {
    const { error } = await supabase.from("user_roles").delete().eq("id", id);
    if (error) toast.error("Couldn't remove access"); else refresh();
  }
  async function revoke(id: string) {
    const { error } = await supabase.from("invitations").delete().eq("id", id);
    if (error) toast.error("Couldn't revoke"); else refresh();
  }
  if (members.isLoading) return <Loader2 className="mt-6 animate-spin" />;
  return (
    <div className="mt-6 grid gap-10">
      <section>
        <h2 className="text-2xl">Staff</h2>
        <ul className="mt-4 divide-y divide-border border border-border bg-card">
          {members.data?.roles.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span>{m.email}{m.user_id === userId && <span className="text-muted-foreground"> (you)</span>}</span>
              <div className="flex gap-2">
                <select className="field w-auto" value={m.role} onChange={(e) => changeRole(m.id, e.target.value as Role)} aria-label={`Role for ${m.email}`}>
                  {(["owner", "admin", "editor", "viewer"] as Role[]).map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                {m.user_id !== userId && <Button variant="outline" size="sm" onClick={() => remove(m.id)}>Remove</Button>}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl">Invite staff</h2>
        <p className="mt-2 text-sm text-muted-foreground">Only invited emails receive a role when they create an account. Invitations expire after 14 days. Automatic invitation emails are not set up yet — tell the person directly.</p>
        <form onSubmit={invite} className="mt-4 flex flex-wrap gap-3">
          <input name="email" type="email" required placeholder="name@company.com" className="field max-w-xs" aria-label="Email" />
          <select name="role" className="field w-auto" defaultValue="editor" aria-label="Role">
            <option value="admin">admin</option><option value="editor">editor</option><option value="viewer">viewer</option>
          </select>
          <Button type="submit">Invite</Button>
        </form>
        {!!members.data?.invites.length && (
          <ul className="mt-4 divide-y divide-border border border-border bg-card">
            {members.data.invites.map((i) => (
              <li key={i.id} className="flex items-center justify-between p-4 text-sm">
                <span>{i.email} · {i.role} · expires {new Date(i.expires_at).toLocaleDateString("en-JM")}</span>
                <Button variant="outline" size="sm" onClick={() => revoke(i.id)}>Revoke</Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
