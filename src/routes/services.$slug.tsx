import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Ampersand, CtaBand } from "@/components/site/SiteChrome";
import { InquiryForm } from "@/components/site/Forms";
import { contentQuery, useContent } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ context, params }) => {
    const c = await context.queryClient.ensureQueryData(contentQuery);
    const s = c.services.find((x) => x.slug === params.slug);
    if (!s) throw notFound();
    return { title: s.seo_title || `${s.title} — Balance and Brand`, description: s.seo_description || s.summary };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Service — Balance and Brand" }, { name: "robots", content: "noindex" }] };
    return seo(loaderData.title, loaderData.description);
  },
  component: ServicePage,
});

function ServicePage() {
  const { slug } = Route.useParams();
  const { services } = useContent();
  const index = services.findIndex((x) => x.slug === slug);
  const s = services[index]!;
  return (
    <>
      <section className="glow-warm relative overflow-hidden border-b border-border/60">
        <Ampersand className="absolute -right-6 -top-10 text-[16rem] text-gold/10 md:right-8 md:-top-16 md:text-[26rem]" />
        <div className="container-edit relative pb-14 pt-12 md:pb-24 md:pt-20">
          <Link to="/services" className="link-underline inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All services</Link>
          <div className="fade-up mt-10 flex items-center gap-4">
            <span className="font-display text-xl italic text-gold">0{index + 1}</span>
            <span className="gold-rule w-10" />
            <p className="eyebrow">{s.tagline}</p>
          </div>
          <h1 className="fade-up mt-6 max-w-4xl text-[2.9rem] md:text-7xl" style={{ animationDelay: "80ms" }}>{s.title}</h1>
          <p className="fade-up mt-6 max-w-2xl text-lg text-muted-foreground" style={{ animationDelay: "160ms" }}>{s.summary}</p>
        </div>
      </section>
      {s.image_url && <div className="container-edit mt-14"><img src={s.image_url} alt="" loading="lazy" className="aspect-[16/7] w-full object-cover" /></div>}
      <section className="container-edit mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-7">
          <p className="whitespace-pre-line font-display text-[1.6rem] leading-snug md:text-[1.9rem]">{s.body}</p>
          {s.disclaimer && (
            <p className="mt-10 flex gap-3 border-l-2 border-gold bg-card p-5 text-sm leading-relaxed text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0 text-gold" />{s.disclaimer}</p>
          )}
        </div>
        <aside className="md:col-span-5">
          <div className="surface-dark relative p-8 shadow-lift md:sticky md:top-28 md:p-10">
            <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-[image:var(--gold-foil)]" />
            <p className="eyebrow">What’s included</p>
            <ul className="mt-6 space-y-4">
              {s.includes.map((x) => (
                <li key={x} className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0">
                  <Check className="mt-1 size-4 shrink-0 text-gold" />
                  {x}
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-8 w-full"><Link to="/book">Book a consultation</Link></Button>
          </div>
        </aside>
      </section>
      <section className="container-edit mt-24 md:mt-32" data-reveal>
        <div className="mx-auto max-w-3xl border-t border-gold pt-12">
          <p className="eyebrow">Enquire</p>
          <h2 className="mt-4 text-4xl md:text-5xl">Ask about <em className="font-normal text-gold">{s.title.toLowerCase()}.</em></h2>
          <div className="mt-10"><InquiryForm defaultService={s.title} /></div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
