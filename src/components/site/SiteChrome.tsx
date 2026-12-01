import { Link } from "@tanstack/react-router";
import { Menu, X, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useContent } from "@/lib/queries";
import { whatsappLink } from "@/lib/validation";
import balanceBrandLogo from "@/assets/balance-brand-logo.webp";

const NAV = [
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/packages", label: "Packages" },
  { to: "/work", label: "Work" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Balance & Brand home">
      <img src={balanceBrandLogo} alt="" className="h-14 w-auto object-contain" />
      <span aria-hidden="true" className="font-display text-xl leading-none tracking-tight lg:text-2xl">
        Balance <span className="text-gold italic">&amp;</span> Brand
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="container-edit flex h-18 items-center justify-between py-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-5 md:flex lg:gap-8">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
              {n.label}
            </Link>
          ))}
          <Button asChild variant="default" size="sm" className="h-10 rounded-sm px-5">
            <Link to="/book">Book a consultation</Link>
          </Button>
        </nav>
        <button className="md:hidden p-2 -mr-2" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border bg-background md:hidden">
          <ul className="container-edit flex flex-col py-4">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} onClick={() => setOpen(false)} className="block py-3 font-display text-2xl">
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-4">
              <Button asChild size="lg" className="w-full">
                <Link to="/book" onClick={() => setOpen(false)}>Book a consultation</Link>
              </Button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { settings } = useContent();
  const wa = whatsappLink(settings.whatsapp_number, "Hello Balance and Brand, I'd like to learn more.");
  return (
    <footer className="site-footer mt-24 bg-ink text-ivory">
      <div className="container-edit grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-3xl">Balance <span className="text-gold italic">&amp;</span> Brand</p>
          <p className="mt-4 max-w-sm text-sm text-ivory/70">Beyond social media. Strategy to execution. Business transformation consultancy based in Jamaica.</p>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            {NAV.map((n) => (<li key={n.to}><Link to={n.to} className="hover:text-ivory">{n.label}</Link></li>))}
            <li><Link to="/book" className="hover:text-ivory">Book a consultation</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Contact</p>
          <ul className="mt-4 space-y-2 text-sm text-ivory/80">
            {settings.location && <li>{settings.location}</li>}
            {settings.contact_email && <li><a href={`mailto:${settings.contact_email}`} className="hover:text-ivory">{settings.contact_email}</a></li>}
            {settings.contact_phone && <li><a href={`tel:${settings.contact_phone}`} className="hover:text-ivory">{settings.contact_phone}</a></li>}
             {wa && <li><a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-ivory"><MessageCircle className="size-4" />WhatsApp</a></li>}
            <li><Link to="/contact" className="hover:text-ivory">Send an enquiry</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/15">
        <div className="container-edit flex flex-col gap-3 py-6 text-xs text-ivory/60 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} Balance and Brand. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-ivory">Privacy</Link>
            <Link to="/terms" className="hover:text-ivory">Terms</Link>

          </div>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  const { settings } = useContent();
  const href = whatsappLink(settings.whatsapp_number, "Hello Balance and Brand, I'd like to learn more.");
  if (!href) return null; // hidden until a real number is configured in admin
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-burgundy text-gold-soft shadow-soft transition-transform hover:scale-105">
      <MessageCircle className="size-6" />
    </a>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="container-edit pb-12 pt-16 md:pb-20 md:pt-28">
      <p className="eyebrow fade-up">{eyebrow}</p>
      <h1 className="fade-up mt-5 max-w-4xl text-5xl md:text-7xl">{title}</h1>
      {children && <div className="fade-up mt-6 max-w-2xl text-lg text-muted-foreground">{children}</div>}
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="container-edit mt-24">
      <div className="grid items-center gap-8 border-y border-border py-14 md:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow">Next step</p>
          <h2 className="mt-3 text-4xl md:text-5xl">Let’s find your balance.</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">A 45-minute consultation to understand your business and where we can help.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg"><Link to="/book">Book a consultation</Link></Button>
          <Button asChild size="lg" variant="editorial"><Link to="/contact">Send an enquiry</Link></Button>
        </div>
      </div>
    </section>
  );
}
