# Balance and Brand

Build a premium production-minded responsive website named Balance and Brand, a Jamaica-based business transformation consultancy. Start working functional MVP now. Brand positioning: beyond social media, strategy to execution. Services: brand strategy/identity, public relations, social media marketing and advertising, business restructuring, staff policies and operations, space remodelling consultation (not licensed architecture), financial administration including bookkeeping, accounts receivable and tax-preparation coordination (do not imply licensed accountant). Modern editorial luxury visual style: cream/ivory, charcoal, muted gold accents, tasteful typography, generous whitespace, beautiful mobile UX, fast accessible navigation. Pages Home, About, Services with six individual detail sections/pages, Packages/Pricing in JMD, Work/Case Studies (clearly labelled placeholders, no fabricated testimonials), Contact, Consultation Booking, Privacy and Terms. Clear CTA, WhatsApp using configurable number (do not invent), functional validated contact forms persisted to database, booking requests persisted with date/time and status, success/error states, spam protections. Show sample package prices ONLY labelled 'illustrative — subject to confirmation' until admin edits them. Create private /admin dashboard with real authentication and RBAC owner/admin/editor/viewer; never use client-side-only authorization; enforce database row level security and backend validation. Admin can edit site copy, services, package descriptions/prices, inquiries and bookings, images and SEO fields. No public customer accounts in MVP. Ensure admin signup is not open for arbitrary privilege escalation; bootstrap first owner safely, invitations controlled by owner. Require MFA for privileged accounts if provider supports it, otherwise flag setup as mandatory before live launch. Security: HTTPS on deployment, safe secrets, secure headers, input validation, rate limiting, anti-spam, audit logging, backup and restore plan, least privilege, dependency scanning and vulnerability testing; document remaining launch tasks, do not claim unhackable. Structure to connect custom domain and professional email later, avoid fake connected integrations. Implement real backend database, real forms and admin, not only mockup. Prioritize launch-ready marketing site then advanced features in stages. Use strong responsive design, metadata, accessibility, optimized assets. If configuration requires credentials, leave clear setup instructions and do not fake success.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8fd48b8b-ff40-4159-982d-dc0f9d44e52b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Claude Code handoff

See [CLAUDE.md](CLAUDE.md) for branding and local setup.
