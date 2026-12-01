import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatJMD } from "@/lib/validation";
import type { PublicContent } from "@/lib/content.functions";
import { cn } from "@/lib/utils";

export function PackageCard({ pkg }: { pkg: PublicContent["packages"][number] }) {
  return (
    <article
      className={cn(
        "relative flex flex-col p-8 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 md:p-9",
        pkg.featured ? "surface-dark shadow-lift md:-my-4 md:py-12" : "border border-border bg-card hover:shadow-soft",
      )}
    >
      {pkg.featured && (
        <>
          <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-[image:var(--gold-foil)]" />
          <p className="eyebrow mb-4">Most requested</p>
        </>
      )}
      <h3 className={cn("text-3xl md:text-[2.15rem]", pkg.featured && "text-foil")}>{pkg.name}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pkg.description}</p>
      <div className="mt-7 border-t border-border pt-7">
        {pkg.price_jmd !== null ? (
          <p className="font-display text-[2.75rem] leading-none">
            {pkg.price_suffix === "from" && <span className="mr-1.5 align-middle font-sans text-sm text-muted-foreground">from</span>}
            {formatJMD(pkg.price_jmd)}
            {pkg.price_suffix && pkg.price_suffix !== "from" && <span className="ml-1.5 font-sans text-sm text-muted-foreground">{pkg.price_suffix}</span>}
          </p>
        ) : (
          <p className="font-display text-3xl">Price on request</p>
        )}
        {!pkg.price_confirmed && pkg.price_jmd !== null && (
          <p className="mt-3 inline-block bg-gold-soft px-2 py-1 text-xs font-medium text-ink">Illustrative — subject to confirmation</p>
        )}
      </div>
      <ul className="mt-7 flex-1 space-y-3.5 text-sm">
        {pkg.features.map((f) => (
          <li key={f} className="flex gap-3">
            <Check className="mt-0.5 size-4 shrink-0 text-gold" />
            {f}
          </li>
        ))}
      </ul>
      <Button asChild variant={pkg.featured ? "default" : "editorial"} size="lg" className="mt-9">
        <Link to="/book">Discuss this package</Link>
      </Button>
    </article>
  );
}
