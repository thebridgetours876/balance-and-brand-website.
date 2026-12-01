import { createFileRoute } from "@tanstack/react-router";
import { CtaBand, PageIntro } from "@/components/site/SiteChrome";
import { useContent } from "@/lib/queries";
import { seo } from "@/lib/seo";
import studio from "@/assets/studio.jpg";

export const Route = createFileRoute("/about")({
  head: () => seo("About — Balance and Brand", "A Jamaica-based business transformation consultancy working across brand, people, space and financial administration."),
  component: About,
});

function About() {
  const { settings } = useContent();
  return (
    <>
      <PageIntro eyebrow="About" title={settings.about_title} />
      <section className="container-edit grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7 space-y-6 text-lg leading-relaxed">
          {settings.about_body?.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="md:col-span-5">
          <img src={studio} alt="Brand guidelines being reviewed" width={1200} height={1408} loading="lazy" className="aspect-[4/5] w-full object-cover" />
        </div>
      </section>
      <section className="container-edit mt-24 grid gap-10 md:grid-cols-3">
        {[
          ["Honest scope", "We’re clear about what we do — and what needs a licensed professional, such as an attorney, architect or accountant."],
          ["Whole-business view", "Brand, operations, people, space and finances are connected. We treat them that way."],
          ["Built to last", "We leave behind systems, documents and capability — not dependence."],
        ].map(([t, d]) => (
          <div key={t} className="border-t border-gold pt-6"><h2 className="text-2xl">{t}</h2><p className="mt-3 text-sm text-muted-foreground">{d}</p></div>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
