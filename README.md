# consolecheat-psn-free (Preview)

Hybrid PlayStation Store free-item finder for **[psfree.consolecheat.com](https://psfree.consolecheat.com/)**:

1. **Serverless backend (`/api/free-items`)** accepts an account's NPSSO token via `POST { npsso }`, exchanges it server-side for a short-lived PlayStation OAuth access token, detects the account's region/locale and online ID, crawls free PlayStation Store items (avatars, themes, free games — strictly `price === 0`), and filters out everything the account already owns.
2. **Browser userscript ([psn-free-checkout](https://github.com/Robfreak/psn-free-checkout))** handles the actual cart checkout in batches of 10 in the user's browser (since Sony blocks server-side cart/checkout calls).

> **Preview notice:** The static frontend is previewable on GitHub Pages (`/docs`), **but the `/api/free-items` backend is NOT deployed yet**. Lookups will return a preview notice until the repository is deployed to Vercel.

## Token Safety Guarantees

- NPSSO, OAuth codes, and PlayStation access/ID tokens are processed **strictly in memory** for the single request and immediately discarded.
- **No database**, **no file writes**, **no logging** of request bodies, tokens, or cookies.
- The frontend never stores the NPSSO in `localStorage` (only language & theme are stored under `consolecheat-psn-free-v1`, with a one-click reset button).
- Responses include `Cache-Control: no-store, max-age=0`.

## API Contract

`POST /api/free-items`

Request:
```json
{ "npsso": "<64-char NPSSO token>" }
```

Success (`200 OK`):
```json
{
  "onlineId": "ExampleID",
  "region": "DE",
  "locale": "de-de",
  "count": 42,
  "items": [
    {
      "productId": "EP...",
      "name": "Example Free Avatar",
      "type": "avatar",
      "storeUrl": "https://store.playstation.com/de-de/product/EP..."
    }
  ]
}
```

Error responses:
- `400` `MISSING_NPSSO` / `INVALID_NPSSO` / `INVALID_JSON`
- `401` `INVALID_NPSSO` (invalid or expired NPSSO)
- `404` `NO_FREE_ITEMS` (no free items found in catalog for the account's region)
- `405` `METHOD_NOT_ALLOWED`
- `429` `RATE_LIMITED` (Sony API rate limit hit)

## Deploy Steps (Vercel)

The planned site is **https://psfree.consolecheat.com**. Vercel hosts both the frontend and the API, and the frontend calls the same-origin endpoint `/api/free-items` (`https://psfree.consolecheat.com/api/free-items`).

1. **Create a Vercel project:**
   - Open the Vercel dashboard → **Add New… → Project** → import `Robfreak/consolecheat-psn-free`.
   - Keep the Root Directory at the repository root and choose the **Other** framework preset. No build command is needed.
   - `vercel.json` already sets `"outputDirectory": "docs"` and `maxDuration: 30` for `api/free-items.js`. Vercel deploys `api/free-items.js` automatically from the repository root.
2. **Set the allowed CORS origin:**
   - In Vercel **Project Settings → Environment Variables**, add `ALLOWED_ORIGIN` with the value `https://psfree.consolecheat.com` (no trailing slash). This is also the default in `api/free-items.js`.
   - Deploy (or redeploy if the project was already deployed before changing the variable).
3. **Add the custom domain:**
   - In the Vercel project → **Settings → Domains**, add `psfree.consolecheat.com`.
   - At the DNS provider for `consolecheat.com`, add the `psfree` record that Vercel shows (usually a CNAME to the Vercel-provided target) and wait for HTTPS to become active.
4. **Verify:**
   - Open `https://psfree.consolecheat.com/` and check that searches return results through `https://psfree.consolecheat.com/api/free-items`.

   Alternative using the existing `consolecheat.com` Vercel project: a separate project is recommended. If you prefer the existing project, copy `api/free-items.js` and `lib/psn.js` plus the contents of `docs/` into it, attach `psfree.consolecheat.com`, and route that host's root to this frontend while keeping the API at `/api/free-items` on the same host.

5. **Add rate limiting before public launch:**
   - In Vercel **Firewall → Rate Limiting**, add a rule on `/api/free-items` (e.g. max 5 requests per 10 minutes per IP) so abuse cannot trigger Sony `429` blocks on your Vercel egress IPs.
6. **Legal information:**
   - The footer links to the main site's [Impressum](https://consolecheat.com/impressum) and [Datenschutz](https://consolecheat.com/datenschutz). Before launch, make sure the main privacy policy also covers this tool's transient NPSSO processing and its `consolecheat-psn-free-v1` localStorage key.

## GitHub Pages preview

The preview remains at https://robfreak.github.io/consolecheat-psn-free/, published from `main` / `docs`. There is intentionally no `docs/CNAME`: the production domain belongs to Vercel, and adding a CNAME would redirect the GitHub Pages preview.

## Local Tests

```bash
# Unit tests (no secrets needed)
npm test

# End-to-end test against a test account (read-only; never logs tokens)
PSN_NPSSO=... npm run test:e2e
```
