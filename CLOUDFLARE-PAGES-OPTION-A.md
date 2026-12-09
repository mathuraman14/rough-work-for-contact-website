# Option A — Lovable TanStack Start on Cloudflare Pages

## Selected architecture
- Frontend: original Lovable TanStack Start project, preserving the V2 React components and Tailwind design.
- Hosting target: Cloudflare Pages using Nitro's `cloudflare_pages` preset.
- Contact API: existing separate Cloudflare Worker at `/api/contact`.
- Storage: existing private R2 bucket binding `CONTACT_BUCKET` on that Worker.
- Turnstile: real Cloudflare Turnstile widget in the V2 contact form.

## Cloudflare Pages settings
- Framework preset: None
- Root directory: repository root
- Build command: `bun run build`
- Build output directory: `dist`
- Production branch: keep the existing configured production branch (`master`).
- Do not deploy from this ZIP automatically; review and test on the development branch first.

`vite.config.ts` selects the `cloudflare_pages` Nitro preset for normal local/CI builds. It leaves the hosted Lovable sandbox configuration alone.

## Worker
The Worker remains a separate deployment. Its source is `worker/src/index.js`.
The form sends same-origin POST requests to `/api/contact`; the existing Worker route must continue to route that path to `aman-contact-api`.
The Worker still writes only to the existing private R2 bucket and remains disabled by `CONTACT_FORM_ENABLED=false`.
The Worker method allowlist now includes LinkedIn, WhatsApp, Email, Zoom, Discord, Instagram and Other.

## Turnstile
The public site key is configured as `VITE_TURNSTILE_SITE_KEY` when desired; if unset, the existing public site key is used as a fallback. The secret remains exclusively in the Worker secret `TURNSTILE_SECRET`.
For local/preview testing, ensure the hostname is permitted by the Turnstile widget and Worker hostname allowlist. No Cloudflare dashboard settings have been changed in this package.

## Review and test sequence
1. Install dependencies using the repository's Bun lockfile (`bun install --frozen-lockfile`).
2. Run `bun run build`.
3. Run the generated Pages output locally with Wrangler Pages preview (`bunx wrangler pages dev dist`) after installing Wrangler if needed.
4. Review `/` and `/contact` at desktop and mobile sizes, including all three theme modes.
5. Only during the planned testing phase, test Turnstile and the Worker API. The form is expected to receive `503` while `CONTACT_FORM_ENABLED=false`; do not enable it before end-to-end tests and explicit approval.

## Important separation
The Pages build does not deploy the separate Worker. Deploy the Worker separately only after review and approval.
