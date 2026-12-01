import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/site/SiteChrome";
import { PackageCard } from "@/components/site/PackageCard";
import { contentQuery, useContent } from "@/lib/queries";
import { seo } from "@/lib/seo";
import hero from "@/assets/hero.jpg";
import studio from "@/assets/studio.jpg";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  head: ({ loaderData }) =>
    seo(
      loaderData?.settings.seo_home_title || "Balance and Brand — Business Transformation Consultancy, Jamaica",
      loaderData?.settings.seo_home_description || "Jamaica-based consultancy for brand, PR, social media, restructuring, operations, space and financial administration.",
    ),
  component: Home,
});

function Home() {
  const { settings, services, packages } = useContent();
  return (
    <>
      <section className="container-edit grid gap-10 pb-20 pt-12 md:grid-cols-12 md:pt-20">
        <div className="md:col-span-6 md:pt-10">
          <p className="eyebrow fade-up">{settings.hero_eyebrow}</p>
          <h1 className="fade-up mt-6 text-5xl md:text-[5.25rem]">{settings.hero_title}</h1>
          <p className="fade-up mt-6 max-w-lg text-lg text-muted-foreground">{settings.hero_subtitle}</p>
          <div className="fade-up mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><Link to="/book">Book a consultation</Link></Button>
            <Button asChild size="lg" variant="editorial"><Link to="/services">Explore services</Link></Button>
          </div>
        </div>
        <div className="md:col-span-6">
          <img src={hero} alt="A calm, sunlit consultancy studio with a dark wood table and brass lamp" width={1600} height={1104} fetchPriority="high" className="aspect-[4/5] w-full object-cover md:aspect-[5/6]" />
        </div>
      </section>

      <section className="border-y border-border bg-secondary/60">
        <div className="container-edit grid gap-6 py-14 md:grid-cols-3">
          {[
            ["Strategy", "Clarity on who you are, who you serve and where you’re going."],
            ["Structure", "Roles, policies, space and finances that support the promise."],
            ["Execution", "Hands-on delivery, not just a deck — we stay through implementation."],
          ].map(([t, d], i) => (
            <div key={t} className="flex gap-5">
              <span className="font-display text-3xl text-gold">0{i + 1}</span>
              <div><h2 className="text-2xl">{t}</h2><p className="mt-2 text-sm text-muted-foreground">{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-edit mt-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><p className="eyebrow">What we do</p><h2 className="mt-4 max-w-2xl text-4xl md:text-6xl">Six disciplines. One balanced business.</h2></div>
          <Link to="/services" className="text-sm underline underline-offset-4">All services</Link>
        </div>
        <ul className="mt-12 grid border-t border-border md:grid-cols-2">
          {services.map((s, i) => (
            <li key={s.slug} className="border-b border-border md:odd:border-r">
              <Link to="/services/$slug" params={{ slug: s.slug }} className="group flex items-start justify-between gap-6 p-6 transition-colors hover:bg-card md:p-10">
                <div>
                  <span className="text-xs text-muted-foreground">0{i + 1}</span>
                  <h3 className="mt-2 text-3xl">{s.title}</h3>
                  <p className="mt-2 max-w-md text-sm text-muted-foreground">{s.summary}</p>
                </div>
                <ArrowUpRight className="size-5 shrink-0 text-gold transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-edit mt-28 grid items-center gap-12 md:grid-cols-2">
        <img src={studio} alt="A consultant reviewing brand guidelines and fabric swatches" width={1200} height={1408} loading="lazy" className="aspect-[4/5] w-full object-cover" />
        <div>
          <p className="eyebrow">Beyond social media</p>
          <h2 className="mt-4 text-4xl md:text-5xl">A brand is only as strong as the business behind it.</h2>
          <span className="gold-rule mt-8" />
          <p className="mt-8 text-muted-foreground">Posting more rarely fixes the real problem. We look at the whole picture — the way you’re perceived, the way you’re organised, the space customers walk into and the numbers that keep you steady — then help you put it right.</p>
          <Button asChild variant="link" className="mt-6 px-0"><Link to="/about">About our approach →</Link></Button>
        </div>
      </section>

      {packages.length > 0 && (
        <section className="container-edit mt-28">
          <p className="eyebrow">Packages</p>
          <h2 className="mt-4 text-4xl md:text-5xl">Ways to work together</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">{packages.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
