import { createFileRoute } from "@tanstack/react-router";
import { BookingForm } from "@/components/site/Forms";
import { PageIntro } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/book")({
  head: () => seo("Book a Consultation — Balance and Brand", "Request a consultation with Balance and Brand. Choose a preferred date and time."),
  component: Book,
});

function Book() {
  return (
    <>
      <PageIntro eyebrow="Consultation" title="Book a consultation.">
        Choose a preferred weekday and time (Jamaica time). We’ll confirm availability with you directly.
      </PageIntro>
      <section className="container-edit max-w-3xl"><BookingForm /></section>
    </>
  );
}
