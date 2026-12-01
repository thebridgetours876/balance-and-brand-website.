import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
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
      <section className="container-edit mt-6 md:mt-10">
        {services.map((s, i) => (
          <article key={s.slug} data-reveal className="border-b border-border">
            <Link to="/services/$slug" params={{ slug: s.slug }} className="group -mx-5 grid gap-5 px-5 py-10 transition-colors duration-300 hover:bg-card md:-mx-8 md:grid-cols-12 md:gap-6 md:px-8 md:py-14">
              <span className="font-display text-5xl italic leading-none text-gold md:col-span-1">0{i + 1}</span>
              <div className="md:col-span-5">
                <h2 className="text-[2.2rem] transition-colors group-hover:text-burgundy md:text-[2.6rem]">{s.title}</h2>
                <p className="mt-2 font-display text-xl italic text-gold">{s.tagline}</p>
              </div>
              <div className="md:col-span-6">
                <p className="leading-relaxed text-muted-foreground">{s.summary}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
                  Explore {s.title}
                  <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </article>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
