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
      <section className="container-edit mt-14 grid gap-14 md:mt-20 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-7"><BookingForm /></div>
        <aside className="md:col-span-5">
          <div className="border border-border bg-card p-8 shadow-soft md:sticky md:top-28 md:p-10">
            <p className="eyebrow">What to expect</p>
            <ol className="mt-6 space-y-6">
              {[
                ["Request a time", "Choose a preferred weekday, time and meeting format."],
                ["We confirm", "We’ll confirm availability with you directly by email or phone."],
                ["We meet", "A 45-minute conversation about your business and where we can help."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span className="font-display text-3xl italic leading-none text-gold">0{i + 1}</span>
                  <div>
                    <p className="font-display text-2xl leading-tight">{t}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </section>
    </>
  );
}
