import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand, PageIntro } from "@/components/site/SiteChrome";
import { useContent } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/")({
  head: () => seo("Services — Balance and Brand", "Brand strategy, PR, social media, restructuring and operations, space consultation and financial administration in Jamaica."),
  component: Services,
});

function Services() {
  const { services } = useContent();
  return (
    <>
      <PageIntro eyebrow="Services" title="From brand to balance sheet.">
        Six connected disciplines. Engage one, or let us bring them together.
      </PageIntro>
      <section className="container-edit space-y-0 border-t border-border">
        {services.map((s, i) => (
          <article key={s.slug} className="grid gap-6 border-b border-border py-12 md:grid-cols-12">
            <span className="font-display text-4xl text-gold md:col-span-1">0{i + 1}</span>
            <div className="md:col-span-5"><h2 className="text-4xl">{s.title}</h2><p className="mt-2 italic text-muted-foreground font-display text-xl">{s.tagline}</p></div>
            <div className="md:col-span-6">
              <p className="text-muted-foreground">{s.summary}</p>
              <Link to="/services/$slug" params={{ slug: s.slug }} className="mt-5 inline-block text-sm underline underline-offset-4">Learn more about {s.title}</Link>
            </div>
          </article>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
