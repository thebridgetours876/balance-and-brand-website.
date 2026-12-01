import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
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
      <section className="container-edit grid gap-16 md:grid-cols-12">
        <div className="md:col-span-7"><InquiryForm /></div>
        <aside className="space-y-8 md:col-span-4 md:col-start-9">
          <div><p className="eyebrow">Prefer to talk?</p><p className="mt-3 text-muted-foreground">Request a consultation time that suits you.</p><Button asChild variant="editorial" className="mt-4"><Link to="/book">Book a consultation</Link></Button></div>
          {wa && <div><p className="eyebrow">WhatsApp</p><Button asChild variant="gold" className="mt-4"><a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle /> Message us</a></Button></div>}
          <div className="space-y-1 text-sm">
            {settings.location && <p>{settings.location}</p>}
            {settings.contact_email && <p><a className="underline" href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></p>}
            {settings.contact_phone && <p><a className="underline" href={`tel:${settings.contact_phone}`}>{settings.contact_phone}</a></p>}
          </div>
        </aside>
      </section>
    </>
  );
}
