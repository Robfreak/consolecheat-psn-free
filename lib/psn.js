/**
 * PlayStation Store free-item finder (hybrid backend helper).
 *
 * TOKEN SAFETY:
 * - NPSSO, OAuth codes, and access/refresh/id tokens are held ONLY in memory
 *   for the duration of a single request and never logged, persisted, or written
 *   to disk or any database.
 */

const AUTH_BASE = "https://ca.account.sony.com/api/authz/v3/oauth";
const CLIENT_ID = "09515159-7237-4370-9b40-3806e67c0891";
const REDIRECT_URI = "com.scee.psxandroid.scecompcall://redirect";
const BASIC_AUTH =
  "Basic MDk1MTUxNTktNzIzNy00MzcwLTliNDAtMzgwNmU2N2MwODkxOnVjUGprYTV0bnRCMktxc1A=";

const GQL_URL = "https://web.np.playstation.com/api/graphql/v1/op";
const HASH_CATEGORY_GRID =
  "4ce7d410a4db2c8b635a48c1dcec375906ff63b19dadd87e073f8fd0c0481d35";
const HASH_PRICING_BY_CONCEPT =
  "abcb311ea830e679fe2b697a27f755764535d825b24510ab1239a4ca3092bd09";
const FREE_GAMES_CATEGORY_ID = "d9930400-c5c7-4a06-a28d-cc74888426dc";

const FETCH_TIMEOUT_MS = 12000;

export class PsnApiError extends Error {
  constructor(code, status, message) {
    super(message);
    this.name = "PsnApiError";
    this.code = code;
    this.status = status;
  }
}

export function validateNpsso(raw) {
  if (typeof raw !== "string") {
    throw new PsnApiError(
      "MISSING_NPSSO",
      400,
      "Missing NPSSO token in request body."
    );
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 32 || trimmed.length > 256 || /\s/.test(trimmed)) {
    throw new PsnApiError(
      "INVALID_NPSSO",
      400,
      "Invalid NPSSO token format. Copy the 64-character value from ca.account.sony.com/api/v1/ssocookie."
    );
  }
  return trimmed;
}

export function parseJwtClaims(token) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length < 2) return null;
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function normalizeLocale(rawLocale, rawCountry) {
  const region = (typeof rawCountry === "string" && /^[a-zA-Z]{2}$/.test(rawCountry.trim())
    ? rawCountry.trim().toUpperCase()
    : "US");
  const cleaned = typeof rawLocale === "string"
    ? rawLocale.trim().replace(/_/g, "-").toLowerCase()
    : "";
  if (/^[a-z]{2}-[a-z]{2}$/.test(cleaned)) {
    return { region, locale: cleaned, lang: cleaned.slice(0, 2) };
  }
  const fallbackLang = region === "DE" || region === "AT" ? "de" : "en";
  return {
    region,
    locale: `${fallbackLang}-${region.toLowerCase()}`,
    lang: fallbackLang,
  };
}

export function buildStoreUrl(locale, productId) {
  return `https://store.playstation.com/${encodeURIComponent(locale)}/product/${encodeURIComponent(productId)}`;
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const idx = nextIndex++;
      if (idx >= items.length) break;
      results[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

/**
 * Exchange an NPSSO cookie value for a short-lived PlayStation OAuth access token
 * and extract account identity + region/locale from the JWT claims.
 */
export async function exchangeNpsso(npsso) {
  const params = new URLSearchParams({
    access_type: "offline",
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "psn:mobile.v2.core psn:clientapp",
  });

  const authRes = await fetchWithTimeout(`${AUTH_BASE}/authorize?${params}`, {
    headers: { Cookie: `npsso=${npsso}` },
    redirect: "manual",
  });

  if (authRes.status === 429) {
    throw new PsnApiError(
      "RATE_LIMITED",
      429,
      "PlayStation API rate limit reached. Please wait a moment and try again."
    );
  }

  const location = authRes.headers.get("location") || "";
  if (!location.includes("code=")) {
    throw new PsnApiError(
      "INVALID_NPSSO",
      401,
      "Invalid or expired NPSSO token. Sign in on playstation.com and fetch a fresh NPSSO."
    );
  }

  let code = null;
  try {
    const queryPart = location.includes("redirect/")
      ? location.split("redirect/")[1]
      : new URL(location).search;
    code = new URLSearchParams(queryPart).get("code");
  } catch {
    code = null;
  }

  if (!code) {
    throw new PsnApiError(
      "INVALID_NPSSO",
      401,
      "Could not extract OAuth authorization code from Sony response."
    );
  }

  const tokenRes = await fetchWithTimeout(`${AUTH_BASE}/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: BASIC_AUTH,
    },
    body: new URLSearchParams({
      code,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
      token_format: "jwt",
    }),
  });

  if (tokenRes.status === 429) {
    throw new PsnApiError(
      "RATE_LIMITED",
      429,
      "PlayStation token endpoint rate limit reached. Please try again later."
    );
  }

  const tokenJson = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new PsnApiError(
      "INVALID_NPSSO",
      401,
      "NPSSO token exchange failed. Please fetch a fresh NPSSO token."
    );
  }

  const claims = parseJwtClaims(tokenJson.id_token) || parseJwtClaims(tokenJson.access_token) || {};
  const { region, locale, lang } = normalizeLocale(claims.locale, claims.legal_country);

  return {
    accessToken: tokenJson.access_token,
    onlineId: typeof claims.online_id === "string" ? claims.online_id : "",
    region,
    locale,
    lang,
  };
}

/**
 * Fetch all product/entitlement IDs owned by the authenticated account.
 */
export async function fetchOwnedIds(accessToken) {
  const owned = new Set();
  const fields = "fields=titleMeta,productMeta,skuMeta";
  let offset = 0;
  let total = Infinity;
  let pages = 0;

  while (offset < total && pages < 50) {
    pages++;
    const url = `https://m.np.playstation.com/api/entitlement/v2/users/me/internal/entitlements?${fields}&limit=300&offset=${offset}`;
    const res = await fetchWithTimeout(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (res.status === 429) {
      throw new PsnApiError(
        "RATE_LIMITED",
        429,
        "PlayStation entitlements API rate limit reached. Please try again shortly."
      );
    }
    if (res.status === 401 || res.status === 403) {
      throw new PsnApiError(
        "INVALID_NPSSO",
        401,
        "PlayStation rejected the session while reading owned items."
      );
    }
    if (!res.ok) {
      throw new PsnApiError(
        "UPSTREAM_ERROR",
        502,
        `PlayStation entitlements API returned HTTP ${res.status}.`
      );
    }

    const data = await res.json().catch(() => null);
    if (!data) break;
    total = typeof data.totalResults === "number" ? data.totalResults : 0;
    const list = Array.isArray(data.entitlements) ? data.entitlements : [];
    for (const entry of list) {
      if (entry.id) owned.add(entry.id);
      if (entry.productId) owned.add(entry.productId);
      if (entry.productMeta?.productId) owned.add(entry.productMeta.productId);
      if (entry.skuMeta?.productId) owned.add(entry.skuMeta.productId);
    }
    if (list.length === 0) break;
    offset += 300;
  }

  return owned;
}

async function gqlGet(operationName, variables, sha256Hash, locale) {
  const url = new URL(GQL_URL);
  url.searchParams.set("operationName", operationName);
  url.searchParams.set("variables", JSON.stringify(variables));
  url.searchParams.set(
    "extensions",
    JSON.stringify({ persistedQuery: { version: 1, sha256Hash } })
  );
  const res = await fetchWithTimeout(url, {
    headers: {
      "x-psn-store-locale-override": locale,
      "content-type": "application/json",
    },
  });
  if (res.status === 429) {
    throw new PsnApiError(
      "RATE_LIMITED",
      429,
      "PlayStation Store catalog rate limit reached. Please try again shortly."
    );
  }
  const json = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, json };
}

async function crawlChihiroCategory({ region, lang, category, type, terms, maxPagesPrimary = 3, maxPagesSecondary = 2 }) {
  const found = new Map();
  const tasks = [];

  for (let i = 0; i < terms.length; i++) {
    tasks.push({ term: terms[i], maxPages: i === 0 ? maxPagesPrimary : maxPagesSecondary });
  }

  await mapWithConcurrency(tasks, 6, async ({ term, maxPages }) => {
    for (let page = 0; page < maxPages; page++) {
      const start = page * 100;
      const url = `https://store.playstation.com/store/api/chihiro/00_09_000/search/${encodeURIComponent(region)}/${encodeURIComponent(lang)}/19/${encodeURIComponent(term)}?top_category=${encodeURIComponent(category)}&size=100&start=${start}`;
      const res = await fetchWithTimeout(url, {
        headers: {
          "User-Agent": "Mozilla/5.0",
          Accept: "application/json",
        },
      });
      if (res.status === 429) {
        throw new PsnApiError(
          "RATE_LIMITED",
          429,
          "PlayStation Store search rate limit reached. Please wait a minute and retry."
        );
      }
      if (!res.ok) break;
      const data = await res.json().catch(() => null);
      const links = Array.isArray(data?.links) ? data.links : [];
      for (const link of links) {
        if (link.top_category !== category) continue;
        const sku = link.default_sku;
        // Strictly free items only (numeric price === 0)
        if (!sku || sku.price !== 0) continue;
        if (!link.id || !link.name) continue;
        if (!found.has(link.id)) {
          found.set(link.id, {
            productId: link.id,
            skuId: sku.id || null,
            name: String(link.name).trim(),
            type,
          });
        }
      }
      if (links.length < 100) break;
    }
  });

  return found;
}

async function fetchFreeGames(locale) {
  const found = new Map();
  const concepts = [];
  let offset = 0;
  let totalCount = Infinity;

  while (offset < totalCount && offset < 150) {
    const res = await gqlGet(
      "categoryGridRetrieve",
      {
        id: FREE_GAMES_CATEGORY_ID,
        pageArgs: { size: 50, offset },
        sortBy: { name: "productReleaseDate", isAscending: false },
        filterBy: ["webBasePrice:0-0"],
        facetOptions: [],
      },
      HASH_CATEGORY_GRID,
      locale
    );
    const grid = res.json?.data?.categoryGridRetrieve;
    if (!res.ok || !grid) break;
    const batch = Array.isArray(grid.concepts) ? grid.concepts : [];
    totalCount = typeof grid.pageInfo?.totalCount === "number" ? grid.pageInfo.totalCount : batch.length;
    concepts.push(...batch);
    if (batch.length === 0) break;
    offset += batch.length;
  }

  await mapWithConcurrency(concepts, 8, async (concept) => {
    const res = await gqlGet(
      "metGetPricingDataByConceptId",
      { conceptId: String(concept.id) },
      HASH_PRICING_BY_CONCEPT,
      locale
    );
    const products =
      res.json?.data?.conceptRetrieve?.selectableProducts?.purchasableProducts || [];
    for (const prod of products) {
      if (!prod?.id) continue;
      // Strictly free, non-subscription products only
      if (prod.price?.discountedValue !== 0 || prod.price?.isFree !== true) continue;
      if (prod.price?.isPlus === true) continue;
      if (!found.has(prod.id)) {
        found.set(prod.id, {
          productId: prod.id,
          skuId: prod.price?.skuId || null,
          name: String(prod.name || concept.name || prod.id).trim(),
          type: "game",
        });
      }
    }
  });

  return found;
}

/**
 * List all free store items (avatars, themes, free games) for a region/locale,
 * deduplicated by productId and strictly filtered to price === 0.
 */
export async function fetchFreeCatalog(region, lang, locale) {
  const avatarTerms = [
    "avatar", "free", "a", "e", "i", "o", "u",
    "s", "r", "n", "t", "m", "d", "b", "k", "p", "l", "c", "g", "w",
  ];
  const themeTerms = ["theme", "free", "a", "e", "i", "o", "u", "s", "r", "n", "t"];

  if (lang === "de") {
    avatarTerms.push("kostenlos");
    themeTerms.push("design");
  } else if (lang === "fr") {
    avatarTerms.push("gratuit");
  } else if (lang === "es" || lang === "pt") {
    avatarTerms.push("gratis");
  }

  const [avatars, themes, games] = await Promise.all([
    crawlChihiroCategory({
      region,
      lang,
      category: "avatar",
      type: "avatar",
      terms: avatarTerms,
      maxPagesPrimary: 4,
      maxPagesSecondary: 2,
    }),
    crawlChihiroCategory({
      region,
      lang,
      category: "theme",
      type: "theme",
      terms: themeTerms,
      maxPagesPrimary: 3,
      maxPagesSecondary: 2,
    }),
    fetchFreeGames(locale),
  ]);

  const combined = new Map();
  for (const map of [avatars, themes, games]) {
    for (const [id, item] of map) {
      if (!combined.has(id)) {
        combined.set(id, {
          ...item,
          storeUrl: buildStoreUrl(locale, id),
        });
      }
    }
  }

  const typeOrder = { avatar: 0, theme: 1, game: 2 };
  return [...combined.values()].sort((a, b) => {
    const td = (typeOrder[a.type] ?? 9) - (typeOrder[b.type] ?? 9);
    if (td !== 0) return td;
    return a.name.localeCompare(b.name, locale);
  });
}

export function filterUnowned(catalogItems, ownedIds) {
  return catalogItems
    .filter((item) => {
      if (ownedIds.has(item.productId)) return false;
      if (item.skuId && ownedIds.has(item.skuId)) return false;
      return true;
    })
    .map(({ productId, name, type, storeUrl }) => ({
      productId,
      name,
      type,
      storeUrl,
    }));
}

/**
 * Full pipeline: NPSSO -> access token -> catalog + owned entitlements -> unowned free items.
 */
export async function findUnownedFreeItems(rawNpsso) {
  const npsso = validateNpsso(rawNpsso);
  const session = await exchangeNpsso(npsso);

  const [catalog, ownedIds] = await Promise.all([
    fetchFreeCatalog(session.region, session.lang, session.locale),
    fetchOwnedIds(session.accessToken),
  ]);

  if (catalog.length === 0) {
    throw new PsnApiError(
      "NO_FREE_ITEMS",
      404,
      `No free items were found in the PlayStation Store catalog for region ${session.region} (${session.locale}).`
    );
  }

  const items = filterUnowned(catalog, ownedIds);
  return {
    onlineId: session.onlineId,
    region: session.region,
    locale: session.locale,
    count: items.length,
    items,
  };
}
