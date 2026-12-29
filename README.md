# consolecheat-psn-free (Preview)

Hybrid PlayStation Store free-item finder for **consolecheat.com**:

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

1. **Connect repository to Vercel:**
   - Open the Vercel dashboard → **Add New… → Project** → import `Robfreak/consolecheat-psn-free` (or mount `api/free-items.js` + `lib/psn.js` inside your existing `consolecheat.com` Vercel project).
   - `vercel.json` is already configured with `"outputDirectory": "docs"` and `maxDuration: 30` for `api/free-items.js`.
2. **Set the allowed CORS origin:**
   - In Vercel **Project Settings → Environment Variables**, add:
     - Name: `ALLOWED_ORIGIN`
     - Value: your final frontend origin (for example `https://free.consolecheat.com` or `https://consolecheat.com`, with no trailing slash).
3. **Add a custom domain / route (when ready to launch):**
   - Option A (standalone subdomain): attach `free.consolecheat.com` (or `free-api.consolecheat.com` if you host the UI on `consolecheat.com` and only call the API cross-origin).
   - Option B (same-origin on main site): copy `api/free-items.js` and `lib/psn.js` into your main `consolecheat.com` Vercel repo so the frontend calls `/api/free-items` on the same origin.
4. **Add rate limiting before public launch:**
   - In Vercel **Firewall → Rate Limiting**, add a rule on `/api/free-items` (e.g. max 5 requests per 10 minutes per IP) so abuse cannot trigger Sony `429` blocks on your Vercel egress IPs.
5. **Fill in the Impressum:**
   - Replace the placeholders in `docs/index.html` (`#imprint-backdrop`) with real operator details before making the page public.

## Local Tests

```bash
# Unit tests (no secrets needed)
npm test

# End-to-end test against a test account (read-only; never logs tokens)
PSN_NPSSO=... npm run test:e2e
```
