import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/site/SiteChrome";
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
  const s = services.find((x) => x.slug === slug)!;
  return (
    <>
      <section className="container-edit pb-12 pt-16 md:pt-28">
        <Link to="/services" className="text-sm text-muted-foreground hover:text-foreground">← All services</Link>
        <p className="eyebrow mt-8">{s.tagline}</p>
        <h1 className="mt-5 max-w-4xl text-5xl md:text-7xl">{s.title}</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{s.summary}</p>
      </section>
      {s.image_url && <div className="container-edit"><img src={s.image_url} alt="" loading="lazy" className="aspect-[16/7] w-full object-cover" /></div>}
      <section className="container-edit mt-12 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="whitespace-pre-line text-lg leading-relaxed">{s.body}</p>
          {s.disclaimer && (
            <p className="mt-8 flex gap-3 border-l-2 border-gold bg-card p-4 text-sm text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0 text-gold" />{s.disclaimer}</p>
          )}
        </div>
        <aside className="md:col-span-5">
          <h2 className="text-2xl">What’s included</h2>
          <ul className="mt-5 space-y-3">{s.includes.map((x) => <li key={x} className="flex gap-3"><Check className="mt-1 size-4 text-gold" />{x}</li>)}</ul>
          <Button asChild size="lg" className="mt-8 w-full"><Link to="/book">Book a consultation</Link></Button>
        </aside>
      </section>
      <section className="container-edit mt-24 max-w-3xl">
        <h2 className="text-4xl">Ask about {s.title.toLowerCase()}</h2>
        <div className="mt-8"><InquiryForm defaultService={s.title} /></div>
      </section>
      <CtaBand />
    </>
  );
}
