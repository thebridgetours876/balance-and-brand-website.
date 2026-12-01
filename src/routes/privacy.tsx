import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => seo("Privacy Policy — Balance and Brand", "How Balance and Brand collects, uses and protects personal information."),
  component: Privacy,
});

function Privacy() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Privacy policy" />
      <article className="container-edit mt-14 max-w-3xl space-y-6 leading-relaxed md:mt-20">
        <p className="border-l-2 border-gold bg-card p-4 text-sm">Draft template — to be reviewed by a Jamaican attorney for compliance with the Data Protection Act, 2020 before launch.</p>
        <h2 className="text-3xl">What we collect</h2>
        <p>When you submit an enquiry or consultation request we collect the details you provide: name, email, phone, business name, service of interest, preferred date and time, and your message. We also store a one-way hashed technical identifier derived from your connection to prevent spam and abuse.</p>
        <h2 className="text-3xl">How we use it</h2>
        <p>Only to respond to you, arrange consultations, and keep records of our communications. We do not sell personal data or use it for unrelated marketing without consent.</p>
        <h2 className="text-3xl">Who can access it</h2>
        <p>Access is limited to authorised Balance and Brand staff with multi-factor authentication. Our hosting and database providers process data on our behalf under their security terms.</p>
        <h2 className="text-3xl">Retention & your rights</h2>
        <p>We keep enquiries for as long as needed to serve you and meet legal obligations. You may request access, correction or deletion of your data by contacting us through the contact page.</p>
        <h2 className="text-3xl">Cookies</h2>
        <p>This site uses only essential storage needed for staff sign-in. No advertising trackers are installed.</p>
      </article>
    </>
  );
}
