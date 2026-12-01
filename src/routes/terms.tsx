import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => seo("Terms of Use — Balance and Brand", "Terms governing use of the Balance and Brand website."),
  component: Terms,
});

function Terms() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Terms of use" />
      <article className="container-edit mt-14 max-w-3xl space-y-6 leading-relaxed md:mt-20">
        <p className="border-l-2 border-gold bg-card p-4 text-sm">Draft template — to be reviewed by a Jamaican attorney before launch.</p>
        <h2 className="text-3xl">Information only</h2>
        <p>Content on this website is general information and not professional advice. Engagements are governed by a separate written agreement.</p>
        <h2 className="text-3xl">Scope of services</h2>
        <p>Balance and Brand is a consultancy. We are not a law firm, licensed architecture or engineering practice, or licensed public accounting firm. Space remodelling services are consultative; structural, permit and code matters must be handled by licensed professionals. Financial administration includes bookkeeping, accounts receivable and coordination of tax preparation with your licensed accountant; we do not provide audit, assurance or tax advice.</p>
        <h2 className="text-3xl">Pricing</h2>
        <p>Prices labelled “illustrative — subject to confirmation” are indicative, not offers. Final fees are confirmed in writing.</p>
        <h2 className="text-3xl">Bookings</h2>
        <p>Consultation requests are not confirmed until we confirm them with you directly.</p>
        <h2 className="text-3xl">Governing law</h2>
        <p>These terms are governed by the laws of Jamaica.</p>
      </article>
    </>
  );
}
