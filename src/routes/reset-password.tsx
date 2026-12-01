import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Set a new password — Balance and Brand" },
      { name: "description", content: "Choose a new password for your Balance and Brand staff account." },
      { property: "og:title", content: "Set a new password — Balance and Brand" },
      { property: "og:description", content: "Choose a new password for your Balance and Brand staff account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [err, setErr] = useState<string | null>(null);
  const isRecovery = typeof window !== "undefined" && window.location.hash.includes("type=recovery");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    if (password.length < 12) { setErr("Use at least 12 characters."); return; }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setErr(error.message); else navigate({ to: "/admin", replace: true });
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={onSubmit} className="grid w-full max-w-md gap-5 border border-border bg-card p-10">
        <h1 className="text-3xl">Set a new password</h1>
        {!isRecovery && <p className="text-sm text-muted-foreground">Open this page from the link in your reset email.</p>}
        <input name="password" type="password" minLength={12} required autoComplete="new-password" className="field" aria-label="New password" />
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        <Button type="submit">Save password</Button>
      </form>
    </main>
  );
}
