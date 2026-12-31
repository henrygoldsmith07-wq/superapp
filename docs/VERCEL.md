# Deploying Dayward to Vercel

Dayward is a static site: no build step, no server, no environment variables. Vercel serves the repo root as-is.

## One-time setup

1. Import the GitHub repo on Vercel (Project → Add New → Project → `henrygoldsmith07-wq/superapp`).
2. Framework preset: **Other**. Build Command: *(leave empty)*. Output Directory: *(leave empty — the repo root)*.
3. Deploy. `vercel.json` in the repo sets the headers that matter:
   - `/sw.js` — `Cache-Control: no-cache, no-store, must-revalidate` (so a new shell version ships immediately) and `Service-Worker-Allowed: /`.
   - `/index.html` — `Cache-Control: no-cache`.
   - `/manifest.webmanifest` — `Content-Type: application/manifest+json`.
   - Everything — `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
   - `cleanUrls` and no trailing slash, so `/index.html` is served at `/`.

## CLI (optional)

```bash
npx vercel        # preview deployment
npx vercel --prod # production deployment
```

No build is run; the uploaded files are the deployed files.

## After a deploy

- Open the deployment URL on a phone; the Install chip appears in the Today top bar when the browser offers installation.
- `sw.js` bumps its `VERSION` whenever the shell changes, so a reload picks up new files; a stale shell resolves on the next reload.
- The app makes no network requests at runtime — everything is local (localStorage `dayward.v1`).

## Notes

- The repository also contains `docs/`, `tests/` and `scripts/`; they deploy too but are never linked from the app.
- `dist/dayward.html` is an older single-file prototype; leave it as is.
