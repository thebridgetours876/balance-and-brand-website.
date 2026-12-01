import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Ampersand, CtaBand, PageIntro } from "@/components/site/SiteChrome";
import { useContent } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/work")({
  head: () => seo("Work & Case Studies — Balance and Brand", "Client stories from Balance and Brand, published with permission."),
  component: Work,
});

function Work() {
  const { cases } = useContent();
  return (
    <>
      <PageIntro eyebrow="Work" title="Case studies, published with permission.">
        Real client work, shared only with consent. We respect the confidentiality of every business we work with.
      </PageIntro>
      <section className="container-edit mt-14 grid gap-6 md:mt-20 md:grid-cols-3">
        {cases.length === 0 && (
          <div className="relative overflow-hidden border border-border bg-card p-8 shadow-soft md:col-span-3 md:p-14">
            <Ampersand className="absolute -bottom-24 -right-4 text-[18rem] text-gold/10 md:text-[24rem]" />
            <div className="relative max-w-2xl">
              <p className="eyebrow">Coming soon</p>
              <h2 className="mt-4 text-4xl md:text-5xl">Good work deserves a <em className="font-normal text-gold">considered story.</em></h2>
              <p className="mt-5 leading-relaxed text-muted-foreground">Our client stories will appear here when they are ready and approved for sharing. In the meantime, we’re happy to discuss our approach to your business in a consultation.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg"><Link to="/book">Book a consultation</Link></Button>
                <Button asChild size="lg" variant="editorial"><Link to="/services">Explore services</Link></Button>
              </div>
            </div>
          </div>
        )}
        {cases.map((c) => (
          <article key={c.id} data-reveal className="border border-border bg-card p-8 transition-shadow hover:shadow-soft">
            {c.is_placeholder && <p className="mb-4 inline-block bg-muted px-2 py-1 text-xs font-medium uppercase tracking-wider">Placeholder</p>}
            {c.image_url && <img src={c.image_url} alt="" loading="lazy" className="mb-6 aspect-[4/3] w-full object-cover" />}
            <p className="eyebrow">{c.sector}</p>
            <h2 className="mt-3 text-3xl">{c.title}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{c.summary}</p>
          </article>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
