# Balance & Brand website

Continue this existing Jamaica-based consultancy website. The source snapshot is
Lovable commit `5e08bd5c01f8a3bd75af39b509f95753c748a47b`, with the supplied
logo, website palette, and local setup template added for this handoff.

## Where to work

- `src/styles.css` is the source of truth for colors and typography.
- `src/components/site/SiteChrome.tsx` renders shared header, navigation, footer
  and WhatsApp actions.
- `src/assets/balance-brand-emblem.webp` is the round emblem cropped (unaltered)
  from the supplied transparent logo, used in the site header where the full
  lockup's tagline is too small to read. `src/assets/balance-brand-logo.webp`
  is the full lockup, used in the footer and CTA band. Full-size logo files,
  including `brand/balance-brand-emblem.png`, are in `brand/`.
- `src/routes/` includes public pages, booking, contact, authentication and
  the staff dashboard. `drizzle/migrations/` contains the versioned schema.
- Keep the editable site settings and JMD packages. Follow the WhatsApp
  normalization instruction in `AGENTS.md`.

## Website palette

| Use | Hex |
| --- | --- |
| Burgundy primary actions | `#681F36` |
| Gold text and accents on light surfaces | `#8C5C20` |
| Soft gold on dark surfaces | `#F2DC93` |
| Ivory background | `#FAF6ED` |
| Charcoal text and footer | `#201917` |

The gold tones were chosen from the supplied logo's metallic range. Burgundy,
ivory and charcoal are website colors. Use the supplied image as-is for the logo.

## Run it locally

Use Node 22.12+ or Node 24 and Bun for the checked-in lockfile.

```sh
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

Fill in `.env.local` using the existing Supabase project's values. Use the
publishable key in both publishable-key variables and the service-role key
only in `SUPABASE_SERVICE_ROLE_KEY`. Keep actual values in local environment
files or the deployment provider. If Node/npm is your installed toolchain, use
`npm install` and `npm run dev` instead.

The site renders with its existing Supabase content and requires valid
configuration for contact, bookings and staff workflows. For the current
database, check migration history before applying SQL. For a fresh project,
review and apply the numbered migrations in order and test auth and form
submissions against that separate project first. SQL is source schema and
seed data for the website. A live database backup is a separate export.

Run `bun run test` and `bun run build` after changes. The existing build
configuration targets Vercel. Check the rendered site at desktop and mobile
widths before publishing.
