import { Link } from "@tanstack/react-router";
import { Menu, X, MessageCircle, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useContent } from "@/lib/queries";
import { whatsappLink } from "@/lib/validation";
import { cn } from "@/lib/utils";
import balanceBrandLogo from "@/assets/balance-brand-logo.webp";
import balanceBrandEmblem from "@/assets/balance-brand-emblem.webp";

const NAV = [
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/packages", label: "Packages" },
  { to: "/work", label: "Work" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="Balance & Brand home">
      <img src={balanceBrandEmblem} alt="" width={256} height={256} className="size-11 object-contain drop-shadow-[0_2px_6px_rgba(140,92,32,0.25)] lg:size-12" />
      <span aria-hidden="true" className="font-display text-xl leading-none tracking-tight lg:text-2xl">
        Balance <span className="text-gold italic">&amp;</span> Brand
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md transition-[border-color,box-shadow] duration-300",
        scrolled ? "border-border/80 shadow-[0_10px_30px_-24px_rgba(32,25,23,0.45)]" : "border-transparent",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="container-edit flex h-18 items-center justify-between py-3">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 md:flex lg:gap-9">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="link-underline text-[0.9rem] tracking-wide text-foreground/70 hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {n.label}
            </Link>
          ))}
          <Button asChild variant="default" size="sm" className="h-10 rounded-sm px-5 text-[0.82rem] tracking-wide">
            <Link to="/book">Book a consultation</Link>
          </Button>
        </nav>
        <button
          className="-mr-2 p-2 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="fade-up border-t border-border bg-background md:hidden">
          <ul className="container-edit flex flex-col py-4">
            {NAV.map((n, i) => (
              <li key={n.to} className="border-b border-border/70 last:border-0">
                <Link
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 py-4 font-display text-3xl"
                  activeProps={{ className: "text-burgundy" }}
                >
                  <span className="font-sans text-xs text-gold">0{i + 1}</span>
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-5">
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
    <footer className="site-footer surface-dark relative mt-28 overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[image:var(--gold-foil)] opacity-70" />
      <div className="container-edit grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-6">
          <div className="flex items-center gap-5">
            <img src={balanceBrandLogo} alt="Balance and Brand logo" width={480} height={474} loading="lazy" className="h-24 w-auto object-contain md:h-28" />
            <p className="font-display text-3xl leading-tight md:text-4xl">
              Balance <span className="text-foil italic">&amp;</span> Brand
            </p>
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/70">
            Beyond social media. Strategy to execution. Business transformation consultancy based in Jamaica.
          </p>
          <Link to="/book" className="group mt-8 inline-flex items-center gap-2 font-display text-2xl text-gold-soft">
            Book a consultation
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow">Explore</p>
          <ul className="mt-5 space-y-2.5 text-sm text-ivory/80">
            {NAV.map((n) => (<li key={n.to}><Link to={n.to} className="link-underline hover:text-ivory">{n.label}</Link></li>))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow">Contact</p>
          <ul className="mt-5 space-y-2.5 text-sm text-ivory/80">
            {settings.location && <li>{settings.location}</li>}
            {settings.contact_email && <li><a href={`mailto:${settings.contact_email}`} className="link-underline break-all hover:text-ivory">{settings.contact_email}</a></li>}
            {settings.contact_phone && <li><a href={`tel:${settings.contact_phone}`} className="link-underline hover:text-ivory">{settings.contact_phone}</a></li>}
            {wa && <li><a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-ivory"><MessageCircle className="size-4" />WhatsApp</a></li>}
            <li><Link to="/contact" className="link-underline hover:text-ivory">Send an enquiry</Link></li>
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
      className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-burgundy text-gold-soft ring-1 ring-gold-soft/40 shadow-lift transition-transform hover:scale-105">
      <MessageCircle className="size-6" />
    </a>
  );
}

/** Oversized italic ampersand — the brand's connecting mark, used as a quiet backdrop. */
export function Ampersand({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none select-none font-display italic leading-none", className)}>
      &amp;
    </span>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="glow-warm relative overflow-hidden border-b border-border/60">
      <Ampersand className="absolute -right-6 -top-10 text-[16rem] text-gold/10 md:right-8 md:-top-16 md:text-[26rem]" />
      <div className="container-edit relative pb-14 pt-16 md:pb-24 md:pt-28">
        <div className="fade-up flex items-center gap-4">
          <span className="gold-rule w-10" />
          <p className="eyebrow">{eyebrow}</p>
        </div>
        <h1 className="fade-up mt-6 max-w-4xl text-[2.9rem] md:text-7xl" style={{ animationDelay: "80ms" }}>{title}</h1>
        {children && <div className="fade-up mt-6 max-w-2xl text-lg text-muted-foreground" style={{ animationDelay: "160ms" }}>{children}</div>}
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="container-edit mt-28" data-reveal>
      <div className="surface-burgundy relative overflow-hidden px-6 py-14 shadow-lift md:px-14 md:py-16">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-gold-soft/10 blur-3xl" />
        <div className="relative grid items-center gap-10 md:grid-cols-[auto_1fr_auto]">
          <img src={balanceBrandLogo} alt="" width={480} height={474} loading="lazy" className="hidden h-28 w-auto object-contain md:block" />
          <div>
            <p className="eyebrow">Next step</p>
            <h2 className="mt-3 text-4xl md:text-[3.4rem]">Let’s find your <span className="text-foil italic">balance.</span></h2>
            <p className="mt-4 max-w-xl text-ivory/75">A 45-minute consultation to understand your business and where we can help.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
            <Button asChild size="lg" className="hover:bg-gold-soft/90"><Link to="/book">Book a consultation</Link></Button>
            <Button asChild size="lg" variant="editorial" className="border-ivory/60 hover:bg-ivory hover:text-burgundy"><Link to="/contact">Send an enquiry</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
