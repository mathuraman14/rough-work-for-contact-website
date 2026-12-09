# Aman Mathur — homepage redesign + contact request form

This package preserves the existing site assets and adds a redesigned homepage plus `/contact/`.
The contact API is a separate Cloudflare Worker. Submissions are stored as individual JSON objects in a private R2 bucket. No D1, SQL database, public listing endpoint, email notification, or admin dashboard is included.

## Files
- `index.html` — redesigned homepage
- `contact/index.html` — contact request form
- `assets/img_73psq42hw6ka_developer-workspace.svg` — existing illustration copied to a URL-safe path
- `worker/src/index.js` — Worker API
- `worker/wrangler.toml` — Worker/R2 binding configuration

## Important: not production-ready until configured and tested
The form intentionally contains `REPLACE_WITH_TURNSTILE_SITE_KEY`. The Worker is disabled by default (`CONTACT_FORM_ENABLED = "false"`). Do not enable it until all configuration and tests below pass.

## Cloudflare setup

### 1. Create the private R2 bucket
Create an R2 bucket named `aman-contact-requests`. Do not enable public access or publish an `r2.dev` URL. Keep the bucket private.

### 2. Configure Turnstile
Create a Turnstile widget for `amanmathur.in` and `www.amanmathur.in` (and a separate staging hostname if you will test there).
- Copy the site key into `contact/index.html`, replacing `REPLACE_WITH_TURNSTILE_SITE_KEY`.
- Add the secret as a Worker secret named `TURNSTILE_SECRET`; never put it in HTML, GitHub, or `wrangler.toml`.

### 3. Configure and deploy the Worker
From the `worker/` directory, use Wrangler:
- `npx wrangler login`
- `npx wrangler secret put TURNSTILE_SECRET`
- `npx wrangler deploy`

The R2 binding is declared in `wrangler.toml`. Confirm the bucket name matches exactly.
Set Worker variable `CONTACT_FORM_ENABLED` to `false` initially. After staging tests, change it to `true`.
`ALLOWED_ORIGINS` must contain only the exact production/staging origins that host the form. For staging, add the exact staging origin and add that hostname to the Turnstile widget; the Worker hostname check must also be updated to allow that exact hostname. Do not use wildcard origins.

### 4. Route the API
Configure a Worker route for `amanmathur.in/api/contact*` (and `www` only if the site uses it). The form sends requests to `/api/contact`.
The Worker route should be configured on the same zone as the website. Do not create a broad route that captures the whole site.

### 5. Rate limiting
Add a Cloudflare rate-limiting rule for `POST /api/contact` on the zone. Start conservatively (for example, a small number of requests per IP over a short window) and review false positives before production. Do not rely on in-memory Worker counters for rate limiting.

## Storage and privacy
- The Worker writes one JSON object per accepted submission under `contact-requests/YYYY/MM/`.
- No read/list/delete API is exposed. Review, download, and delete objects through the authenticated Cloudflare dashboard.
- The Worker does not intentionally store visitor IP addresses or user-agent strings in the JSON record. Cloudflare may independently process request metadata under its platform policies.
- Manual retention means you must periodically review and delete objects yourself.
- The contact details are personal information. Limit dashboard access to trusted account members, enable account MFA, and do not share downloaded JSON files.
- The form does not promise absolute security. Turnstile, origin checks, validation, a honeypot and rate limiting are layered controls, not guarantees.

## Test checklist before enabling
1. Confirm R2 bucket is private and no public URL works.
2. Confirm `CONTACT_FORM_ENABLED=false` rejects submissions.
3. Test missing/invalid Turnstile token; must not create an R2 object.
4. Test invalid fields, oversized body, wrong origin and non-POST requests.
5. Test a valid request on staging; confirm exactly one JSON object appears in R2.
6. Confirm no endpoint can list or read stored objects.
7. Confirm rate-limiting rule works.
8. Confirm form closure works by setting `CONTACT_FORM_ENABLED=false`.
9. Only then enable production submissions.

## Deployment workflow
Keep your existing GitHub branch workflow. Add the site changes to `development`, deploy/test on your staging environment, and merge to your production branch only after approval. Deploy the Worker separately. Do not commit the Turnstile secret or any credentials.
