import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatJMD } from "@/lib/validation";
import type { PublicContent } from "@/lib/content.functions";
import { cn } from "@/lib/utils";

export function PackageCard({ pkg }: { pkg: PublicContent["packages"][number] }) {
  return (
    <article className={cn("flex flex-col border bg-card p-8", pkg.featured ? "border-gold shadow-soft" : "border-border")}>
      {pkg.featured && <p className="eyebrow mb-3">Most requested</p>}
      <h3 className="text-3xl">{pkg.name}</h3>
      <p className="mt-3 text-sm text-muted-foreground">{pkg.description}</p>
      <div className="mt-6 border-t border-border pt-6">
        {pkg.price_jmd !== null ? (
          <p className="font-display text-4xl">
            {pkg.price_suffix === "from" && <span className="mr-1 text-base text-muted-foreground">from</span>}
            {formatJMD(pkg.price_jmd)}
            {pkg.price_suffix && pkg.price_suffix !== "from" && <span className="ml-1 text-base text-muted-foreground">{pkg.price_suffix}</span>}
          </p>
        ) : (
          <p className="font-display text-3xl">Price on request</p>
        )}
        {!pkg.price_confirmed && pkg.price_jmd !== null && (
          <p className="mt-2 inline-block bg-accent px-2 py-1 text-xs font-medium">Illustrative — subject to confirmation</p>
        )}
      </div>
      <ul className="mt-6 flex-1 space-y-3 text-sm">
        {pkg.features.map((f) => (<li key={f} className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-gold" />{f}</li>))}
      </ul>
      <Button asChild variant={pkg.featured ? "default" : "editorial"} size="lg" className="mt-8"><Link to="/book">Discuss this package</Link></Button>
    </article>
  );
}
