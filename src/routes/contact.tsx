import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InquiryForm } from "@/components/site/Forms";
import { PageIntro } from "@/components/site/SiteChrome";
import { useContent } from "@/lib/queries";
import { seo } from "@/lib/seo";
import { whatsappLink } from "@/lib/validation";

export const Route = createFileRoute("/contact")({
  head: () => seo("Contact — Balance and Brand", "Send an enquiry to Balance and Brand, a business transformation consultancy in Jamaica."),
  component: Contact,
});

function Contact() {
  const { settings } = useContent();
  const wa = whatsappLink(settings.whatsapp_number, "Hello Balance and Brand, I'd like to learn more.");
  return (
    <>
      <PageIntro eyebrow="Contact" title="Tell us where you are — and where you want to be." />
      <section className="container-edit mt-14 grid gap-14 md:mt-20 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-7"><InquiryForm /></div>
        <aside className="md:col-span-5">
          <div className="surface-dark relative space-y-8 p-8 shadow-lift md:sticky md:top-28 md:p-10">
            <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-[image:var(--gold-foil)]" />
            <div>
              <p className="eyebrow">Prefer to talk?</p>
              <p className="mt-3 font-display text-2xl leading-snug">Request a consultation time that suits you.</p>
              <Button asChild size="lg" className="mt-5 w-full"><Link to="/book">Book a consultation</Link></Button>
            </div>
            {wa && (
              <div className="border-t border-border pt-8">
                <p className="eyebrow">WhatsApp</p>
                <Button asChild size="lg" variant="editorial" className="mt-4 w-full border-ivory/60 hover:bg-ivory hover:text-ink"><a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle /> Message us</a></Button>
              </div>
            )}
            <div className="space-y-2 border-t border-border pt-8 text-sm text-ivory/80">
              {settings.location && <p className="flex items-center gap-3"><MapPin className="size-4 text-gold" />{settings.location}</p>}
              {settings.contact_email && <p className="flex items-center gap-3"><Mail className="size-4 text-gold" /><a className="link-underline break-all" href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></p>}
              {settings.contact_phone && <p className="flex items-center gap-3"><Phone className="size-4 text-gold" /><a className="link-underline" href={`tel:${settings.contact_phone}`}>{settings.contact_phone}</a></p>}
              <p className="pt-2 text-ivory/60">We aim to reply within two business days.</p>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
