import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { contentQuery } from "@/lib/queries";
import { SiteFooter, SiteHeader, WhatsAppFloat } from "@/components/site/SiteChrome";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

function NotFoundComponent() {
  return (
    <div className="glow-warm flex min-h-screen items-center justify-center bg-background px-5">
      <div className="max-w-md text-center">
        <p className="eyebrow">Error 404</p>
        <h1 className="mt-5 text-6xl md:text-7xl">Off <span className="italic text-gold">balance.</span></h1>
        <p className="mt-5 text-muted-foreground">
          The page you’re looking for doesn’t exist or has been moved.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="inline-flex h-12 items-center justify-center rounded-sm bg-primary px-7 text-[0.95rem] font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            Back to home
          </Link>
          <Link to="/contact" className="inline-flex h-12 items-center justify-center rounded-sm border border-foreground/80 px-7 text-[0.95rem] font-medium transition-colors hover:bg-foreground hover:text-background">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-5 text-5xl text-foreground">This page didn’t load.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-12 items-center justify-center rounded-sm bg-primary px-7 text-[0.95rem] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-sm border border-foreground/80 px-7 text-[0.95rem] font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#faf6ed" },
      { property: "og:site_name", content: "Balance and Brand" },
      { property: "og:locale", content: "en_JM" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Hanken+Grotesk:wght@400;500;600&display=swap" },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-JM">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/**
 * Reveal [data-reveal] blocks as they scroll in. Uses the Web Animations API so no
 * DOM attributes change (keeps hydration clean), and only blocks that start below
 * the fold are held back — server-rendered content in view is never hidden.
 */
function useScrollReveal(pathname: string) {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || typeof Element.prototype.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pending = new Map<Element, Animation>();
    const reveal = (el: Element) => {
      pending.get(el)?.play();
      pending.delete(el);
      io.unobserve(el);
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && reveal(e.target)),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    // Fast jumps (End key, scroll restoration) can skip past a block without it ever
    // intersecting; reveal anything that is already above the bottom of the viewport.
    let ticking = 0;
    const sweep = () => {
      ticking = 0;
      pending.forEach((_, el) => el.getBoundingClientRect().top < window.innerHeight && reveal(el));
    };
    const onScroll = () => { if (!ticking) ticking = requestAnimationFrame(sweep); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const raf = requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.getAnimations().length || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        const delay = parseFloat(getComputedStyle(el).getPropertyValue("--reveal-delay")) || 0;
        const anim = el.animate(
          [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }],
          { duration: 900, delay, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" },
        );
        anim.pause();
        pending.set(el, anim);
        io.observe(el);
      });
    });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(ticking);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      pending.forEach((anim) => anim.cancel());
    };
  }, [pathname]);
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const pathname = useLocation({ select: (l) => l.pathname });
  const isApp = pathname.startsWith("/admin") || pathname === "/auth" || pathname === "/reset-password";

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  useScrollReveal(pathname);

  return (
    <QueryClientProvider client={queryClient}>
      {isApp ? (
        <Outlet />
      ) : (
        <>
          <SiteHeader />
          <main id="main">
            <Outlet />
          </main>
          <SiteFooter />
          <WhatsAppFloat />
        </>
      )}
      <Toaster />
    </QueryClientProvider>
  );
}
