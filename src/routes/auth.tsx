import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Staff sign in — Balance and Brand" },
      { name: "description", content: "Staff-only sign in for the Balance and Brand admin area." },
      { property: "og:title", content: "Staff sign in — Balance and Brand" },
      { property: "og:description", content: "Staff-only sign in for the Balance and Brand admin area." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    setBusy(true); setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/admin", replace: true });
      } else if (mode === "up") {
        if (password.length < 12) throw new Error("Use at least 12 characters.");
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (error) throw error;
        setMsg({ kind: "ok", text: "Check your email to confirm your address, then sign in. Access is only granted to the first owner or invited staff." });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMsg({ kind: "ok", text: "If that address has an account, a reset link is on its way." });
      }
    } catch (err) {
      setMsg({ kind: "err", text: err instanceof Error ? err.message : "Something went wrong." });
    } finally { setBusy(false); }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md border border-border bg-card p-10">
        <Link to="/" className="font-display text-2xl">Balance and Brand</Link>
        <h1 className="mt-6 text-3xl">{mode === "in" ? "Staff sign in" : mode === "up" ? "Create staff account" : "Reset password"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">This area is for Balance and Brand staff only. Clients do not need an account.</p>
        <form onSubmit={onSubmit} className="mt-8 grid gap-5">
          <div><label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
          {mode !== "reset" && (
            <div><label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label><input id="password" name="password" type="password" required minLength={mode === "up" ? 12 : 1} autoComplete={mode === "up" ? "new-password" : "current-password"} className="field" /></div>
          )}
          {msg && <p role={msg.kind === "err" ? "alert" : "status"} className={msg.kind === "err" ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>{msg.text}</p>}
          <Button type="submit" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />}{mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}</Button>
        </form>
        <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
          {mode !== "in" && <button className="underline" onClick={() => setMode("in")}>Sign in</button>}
          {mode !== "up" && <button className="underline" onClick={() => setMode("up")}>Invited? Create account</button>}
          {mode !== "reset" && <button className="underline" onClick={() => setMode("reset")}>Forgot password</button>}
        </div>
      </div>
    </main>
  );
}
