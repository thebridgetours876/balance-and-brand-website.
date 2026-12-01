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
      <section className="container-edit mt-14 grid items-center gap-14 md:mt-20 md:grid-cols-12 md:gap-16">
        <div className="space-y-6 text-lg leading-relaxed md:col-span-7 [&>p:first-child]:font-display [&>p:first-child]:text-[1.7rem] [&>p:first-child]:leading-snug md:[&>p:first-child]:text-[2rem]">
          {settings.about_body?.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="frame-gold mr-3.5 md:col-span-5 md:mr-0" data-reveal>
          <img src={studio} alt="Brand guidelines being reviewed" width={1200} height={1408} loading="lazy" className="aspect-[4/5] w-full object-cover" />
        </div>
      </section>
      <section className="surface-dark mt-28 md:mt-36">
        <div className="container-edit py-16 md:py-24">
          <p className="eyebrow">How we work</p>
          <h2 className="mt-4 max-w-2xl text-4xl md:text-5xl">Principles we <em className="text-foil font-normal">hold to.</em></h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
            {[
              ["Honest scope", "We’re clear about what we do — and what needs a licensed professional, such as an attorney, architect or accountant."],
              ["Whole-business view", "Brand, operations, people, space and finances are connected. We treat them that way."],
              ["Built to last", "We leave behind systems, documents and capability — not dependence."],
            ].map(([t, d], i) => (
              <div key={t} data-reveal style={{ "--reveal-delay": `${i * 110}ms` } as React.CSSProperties} className="border-t border-gold pt-6 md:border-l md:border-t-0 md:px-10 md:pt-0 md:first:border-l-0 md:first:pl-0">
                <span className="text-foil font-display text-5xl italic leading-none">0{i + 1}</span>
                <h3 className="mt-5 text-3xl">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
