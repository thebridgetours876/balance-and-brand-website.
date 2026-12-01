import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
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

/** Render the editable headline with its final sentence set in italic gold. */
function HeroTitle({ text }: { text: string }) {
  const m = text.match(/^(.*?[.!?])\s+(\S.*)$/);
  if (!m) return <>{text}</>;
  return (
    <>
      {m[1]} <em className="font-normal text-gold">{m[2]}</em>
    </>
  );
}

const PILLARS = [
  ["Strategy", "Clarity on who you are, who you serve and where you’re going."],
  ["Structure", "Roles, policies, space and finances that support the promise."],
  ["Execution", "Hands-on delivery, not just a deck — we stay through implementation."],
] as const;

function Home() {
  const { settings, services, packages } = useContent();
  const anyIllustrative = packages.some((p) => !p.price_confirmed && p.price_jmd !== null);
  return (
    <>
      <section className="glow-warm relative overflow-hidden">
        <div className="container-edit grid items-center gap-12 pb-20 pt-10 md:grid-cols-12 md:gap-10 md:pb-28 md:pt-16">
          <div className="md:col-span-6 lg:pr-4">
            <div className="fade-up flex items-center gap-4">
              <span className="gold-rule w-10" />
              <p className="eyebrow">{settings.hero_eyebrow}</p>
            </div>
            <h1 className="fade-up mt-6 text-[3.1rem] leading-[1.02] md:text-[5.4rem]" style={{ animationDelay: "80ms" }}>
              <HeroTitle text={settings.hero_title} />
            </h1>
            <p className="fade-up mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: "160ms" }}>{settings.hero_subtitle}</p>
            <div className="fade-up mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "240ms" }}>
              <Button asChild size="lg" className="group shadow-soft">
                <Link to="/book">Book a consultation <ArrowRight className="transition-transform group-hover:translate-x-1" /></Link>
              </Button>
              <Button asChild size="lg" variant="editorial"><Link to="/services">Explore services</Link></Button>
            </div>
          </div>
          <div className="fade-up md:col-span-6" style={{ animationDelay: "120ms" }}>
            <div className="frame-gold mr-3.5 md:mr-0">
              <div className="overflow-hidden">
                <img src={hero} alt="A calm, sunlit consultancy studio with a dark wood table and brass lamp" width={1600} height={1104} fetchPriority="high" className="hero-zoom aspect-[4/3] w-full object-cover object-[70%_50%] md:aspect-[5/6]" />
              </div>
              <div className="surface-dark absolute -bottom-6 left-4 right-10 p-5 shadow-lift md:-left-10 md:bottom-10 md:right-auto md:max-w-[17rem] md:p-6">
                <p className="eyebrow">{services.length} connected disciplines</p>
                <p className="mt-2 font-display text-2xl leading-tight">One partner, from <span className="text-foil italic">brand</span> to <span className="text-foil italic">balance sheet.</span></p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="surface-dark relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[image:var(--gold-foil)] opacity-60" />
        <div className="container-edit grid gap-10 py-16 md:grid-cols-3 md:gap-0 md:py-20">
          {PILLARS.map(([t, d], i) => (
            <div key={t} data-reveal style={{ "--reveal-delay": `${i * 110}ms` } as React.CSSProperties} className="md:border-l md:border-border md:px-10 md:first:border-l-0 md:first:pl-0">
              <span className="text-foil font-display text-6xl italic leading-none">0{i + 1}</span>
              <h2 className="mt-5 text-3xl">{t}</h2>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-edit mt-24 md:mt-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end" data-reveal>
          <div>
            <p className="eyebrow">What we do</p>
            <h2 className="mt-4 max-w-2xl text-[2.6rem] md:text-6xl">Six disciplines. <em className="font-normal text-gold">One balanced business.</em></h2>
          </div>
          <Link to="/services" className="link-underline inline-flex items-center gap-2 self-start text-sm font-medium md:self-auto">All services <ArrowRight className="size-4" /></Link>
        </div>
        <ul className="mt-12 grid border-t border-border md:grid-cols-2">
          {services.map((s, i) => (
            <li key={s.slug} className="border-b border-border md:odd:border-r" data-reveal style={{ "--reveal-delay": `${(i % 2) * 90}ms` } as React.CSSProperties}>
              <Link to="/services/$slug" params={{ slug: s.slug }} className="group relative flex h-full items-start justify-between gap-6 overflow-hidden p-6 transition-colors duration-300 hover:bg-ink md:p-10">
                <div className="relative">
                  <span className="font-display text-lg italic text-gold transition-colors group-hover:text-gold-soft">0{i + 1}</span>
                  <h3 className="mt-2 text-3xl transition-colors group-hover:text-ivory">{s.title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground transition-colors group-hover:text-ivory/70">{s.summary}</p>
                </div>
                <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold transition-all duration-300 group-hover:border-gold-soft group-hover:bg-gold-soft group-hover:text-ink">
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-edit mt-28 grid items-center gap-14 md:mt-36 md:grid-cols-2 md:gap-16">
        <div className="frame-gold mr-3.5 md:mr-0" data-reveal>
          <img src={studio} alt="A consultant reviewing brand guidelines and fabric swatches" width={1200} height={1408} loading="lazy" className="aspect-[4/5] w-full object-cover" />
        </div>
        <div data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
          <p className="eyebrow">Beyond social media</p>
          <h2 className="mt-4 text-[2.6rem] md:text-[3.4rem]">A brand is only as strong as <em className="font-normal text-gold">the business behind it.</em></h2>
          <span className="gold-rule mt-8" />
          <p className="mt-8 text-lg leading-relaxed text-muted-foreground">Posting more rarely fixes the real problem. We look at the whole picture — the way you’re perceived, the way you’re organised, the space customers walk into and the numbers that keep you steady — then help you put it right.</p>
          <Link to="/about" className="link-underline mt-8 inline-flex items-center gap-2 font-medium text-burgundy">About our approach <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      {packages.length > 0 && (
        <section className="container-edit mt-28 md:mt-36">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end" data-reveal>
            <div>
              <p className="eyebrow">Packages</p>
              <h2 className="mt-4 text-[2.6rem] md:text-6xl">Ways to <em className="font-normal text-gold">work together.</em></h2>
            </div>
            <p className="max-w-xs text-sm text-muted-foreground">
              Prices in Jamaican dollars (JMD).{anyIllustrative && " Illustrative prices are confirmed in a written proposal."}
            </p>
          </div>
          <div className="mt-14 grid items-stretch gap-6 md:grid-cols-3 md:gap-5" data-reveal>{packages.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
          <div className="mt-10 text-center" data-reveal>
            <Link to="/packages" className="link-underline inline-flex items-center gap-2 text-sm font-medium">Compare packages <ArrowRight className="size-4" /></Link>
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
