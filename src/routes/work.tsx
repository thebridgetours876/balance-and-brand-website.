import { createFileRoute } from "@tanstack/react-router";
import { CtaBand, PageIntro } from "@/components/site/SiteChrome";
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
      <section className="container-edit grid gap-6 md:grid-cols-3">
        {cases.length === 0 && <div className="md:col-span-3 border-y border-border py-10"><h2 className="text-3xl">Good work deserves a considered story.</h2><p className="mt-4 max-w-2xl text-muted-foreground">Our client stories will appear here when they are ready and approved for sharing. In the meantime, we’re happy to discuss our approach to your business in a consultation.</p></div>}
        {cases.map((c) => (
          <article key={c.id} className="border border-dashed border-border bg-card p-8">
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
