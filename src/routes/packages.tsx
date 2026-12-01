import { createFileRoute } from "@tanstack/react-router";
import { CtaBand, PageIntro } from "@/components/site/SiteChrome";
import { PackageCard } from "@/components/site/PackageCard";
import { useContent } from "@/lib/queries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/packages")({
  head: () => seo("Packages & Pricing (JMD) — Balance and Brand", "Consultancy packages for Jamaican businesses, priced in JMD."),
  component: Packages,
});

function Packages() {
  const { packages } = useContent();
  const anyIllustrative = packages.some((p) => !p.price_confirmed && p.price_jmd !== null);
  return (
    <>
      <PageIntro eyebrow="Packages & pricing" title="Clear starting points, tailored engagements.">
        All prices in Jamaican dollars (JMD). Every engagement is confirmed in a written proposal.
      </PageIntro>
      <section className="container-edit">
        {anyIllustrative && (
          <p role="note" className="mb-8 border-l-2 border-gold bg-card p-4 text-sm">Prices marked <strong>illustrative — subject to confirmation</strong> are indicative only and are not an offer. Final fees are agreed in writing.</p>
        )}
        <div className="grid gap-6 md:grid-cols-3">{packages.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
        <p className="mt-8 text-xs text-muted-foreground">Advertising spend, third-party fees, licensed professional services and applicable taxes (including GCT where registered) are not included unless stated.</p>
      </section>
      <CtaBand />
    </>
  );
}
