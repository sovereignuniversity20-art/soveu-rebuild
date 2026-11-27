# SoveU — Site Rebuild

Rebuild of sovereignuniv.com (currently on Wix) as a self-hosted, edtech-positioned
membership site. Full scope, build order, and open decisions are tracked in the
project plan doc (claude.ai Project: "SoveU Site Rebuild").

## Status

Ninth build round shipped 2026-11-27 (auth-transition fixes, Classroom video
background, hamburger nav restructure, Hub-as-signed-in-homepage), followed
same day by the move off GitHub Pages onto Cloudflare Pages (BrowserRouter,
real per-route URLs, SPA-fallback rewrite in `public/_redirects`). See the
project plan doc for full history.

## Stack

- **Frontend:** React 19 + Vite, Tailwind CSS v4, Framer Motion for content-level motion
- **Hosting:** Cloudflare Pages (custom domain TBD — see `vite.config.js`)
- **Backend:** Supabase (Postgres + Auth + Storage)
- **Payments:** Stripe

v1 ships with ordinary navigation. A literal "walk through rooms" campus
navigation (react-three-fiber) is a planned v2, deliberately decoupled so this
doesn't block getting off Wix. See the project plan for the full reasoning and
the Three.js/R3F learning path.

## Local development

```bash
npm install
npm run dev
```

## Deployment

Hosted on Cloudflare Pages, connected directly to this GitHub repo (Pages'
own git integration, not a GitHub Actions workflow — there's no deploy YAML
to maintain). Pushing to `main` builds and deploys automatically; every
other branch and PR gets its own preview URL.

Build command: `npm run build`. Output directory: `dist`. Environment
variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`,
`VITE_STRIPE_PUBLISHABLE_KEY`) are set in the Cloudflare Pages project's own
settings, not in GitHub.

Once a custom domain is chosen, add it under the Pages project's "Custom
domains" tab — no CNAME file needed, Cloudflare manages DNS and HTTPS for
it directly.
