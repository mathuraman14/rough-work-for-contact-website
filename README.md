# Aman Mathur — Under Construction

This repository uses the original Lovable TanStack Start project as the frontend foundation.

## Canonical pages
- `/` — selected V2 homepage
- `/contact` — selected V2 contact page

The original `/v1/`, `/v2/` and `/v2/contact` routes are retained as reference/compatibility routes. The main navigation points to `/` and `/contact`.

## Architecture
- React + TanStack Start + Vite + Tailwind CSS 4.
- Nitro Cloudflare Pages preset for the frontend (`dist` output).
- Existing `aman-contact-api` Worker remains a separate API deployment.
- Existing private R2 bucket `aman-contact-requests` remains the storage target.
- Real Cloudflare Turnstile verification is rendered in the contact form.
- No database or public submission-reading endpoint is introduced.

See `CLOUDFLARE-PAGES-OPTION-A.md` for build and deployment settings.
