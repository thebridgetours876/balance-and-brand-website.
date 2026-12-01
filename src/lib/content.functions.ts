import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public database configuration is missing");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const SETTING_KEYS = ["whatsapp_number","contact_email","contact_phone","location","hero_eyebrow","hero_title","hero_subtitle","about_title","about_body","seo_home_title","seo_home_description"] as const;
export type SiteSettings = { [K in (typeof SETTING_KEYS)[number]]: string };

export const getPublicContent = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const [settings, services, packages, cases] = await Promise.all([
    sb.from("site_settings").select("key, value"),
    sb.from("services").select("slug, title, tagline, summary, body, includes, disclaimer, image_url, seo_title, seo_description").eq("published", true).order("sort_order"),
    sb.from("packages").select("id, name, description, price_jmd, price_suffix, price_confirmed, features, featured").eq("published", true).order("sort_order"),
    sb.from("case_studies").select("id, title, sector, summary, is_placeholder, image_url").eq("published", true).eq("is_placeholder", false).order("sort_order"),
  ]);
  const err = settings.error ?? services.error ?? packages.error ?? cases.error;
  if (err) throw new Error("Content is temporarily unavailable");
  const map = new Map((settings.data ?? []).map((r) => [r.key, r.value]));
  const s = Object.fromEntries(SETTING_KEYS.map((k) => [k, map.get(k) ?? ""])) as SiteSettings;
  return {
    settings: s,
    services: services.data ?? [],
    packages: (packages.data ?? []).map((p) => ({ ...p, price_jmd: p.price_jmd === null ? null : Number(p.price_jmd) })),
    cases: (cases.data ?? []).filter((c) => c.title.trim() && c.summary.trim()),
  };
});

export type PublicContent = Awaited<ReturnType<typeof getPublicContent>>;
