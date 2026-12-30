import test from "node:test";
import assert from "node:assert/strict";
import {
  PsnApiError,
  validateNpsso,
  normalizeLocale,
  buildStoreUrl,
  filterUnowned,
} from "../lib/psn.js";
import handler, { resolveAllowedOrigin } from "../api/free-items.js";

test("validateNpsso rejects missing and malformed values", () => {
  assert.throws(() => validateNpsso(undefined), (e) => e instanceof PsnApiError && e.code === "MISSING_NPSSO");
  assert.throws(() => validateNpsso("short"), (e) => e instanceof PsnApiError && e.code === "INVALID_NPSSO");
  assert.throws(() => validateNpsso("a".repeat(32) + " " + "b".repeat(32)), (e) => e instanceof PsnApiError && e.code === "INVALID_NPSSO");
  const valid = "A".repeat(64);
  assert.equal(validateNpsso(`  ${valid}  `), valid);
});

test("normalizeLocale handles underscore, hyphen, and fallback", () => {
  assert.deepEqual(normalizeLocale("de_DE", "DE"), { region: "DE", locale: "de-de", lang: "de" });
  assert.deepEqual(normalizeLocale("en-US", "us"), { region: "US", locale: "en-us", lang: "en" });
  assert.deepEqual(normalizeLocale("ja_JP", "JP"), { region: "JP", locale: "ja-jp", lang: "ja" });
  assert.deepEqual(normalizeLocale("", "DE"), { region: "DE", locale: "de-de", lang: "de" });
});

test("buildStoreUrl builds regional product page URL", () => {
  assert.equal(
    buildStoreUrl("de-de", "EP1063-CUSA15547_00-AV00000000000001"),
    "https://store.playstation.com/de-de/product/EP1063-CUSA15547_00-AV00000000000001"
  );
});

test("filterUnowned removes owned productIds and skuIds and strips internal fields", () => {
  const catalog = [
    { productId: "P1", skuId: "S1", name: "Owned by productId", type: "avatar", storeUrl: "https://example/1" },
    { productId: "P2", skuId: "S2", name: "Owned by skuId", type: "theme", storeUrl: "https://example/2" },
    { productId: "P3", skuId: "S3", name: "Free Unowned", type: "game", storeUrl: "https://example/3" },
  ];
  const owned = new Set(["P1", "S2"]);
  assert.deepEqual(filterUnowned(catalog, owned), [
    { productId: "P3", name: "Free Unowned", type: "game", storeUrl: "https://example/3" },
  ]);
});

test("handler rejects GET with 405 and handles OPTIONS preflight with CORS", async () => {
  const headers = {};
  let statusCode = 0;
  let body = null;
  const mockRes = {
    setHeader(k, v) { headers[k] = v; },
    status(c) { statusCode = c; return this; },
    json(b) { body = b; return this; },
    end() { return this; },
  };

  await handler({ method: "OPTIONS", headers: { origin: "https://psfree.consolecheat.com" } }, mockRes);
  assert.equal(statusCode, 204);
  assert.equal(headers["Access-Control-Allow-Origin"], resolveAllowedOrigin());

  await handler({ method: "GET", headers: {} }, mockRes);
  assert.equal(statusCode, 405);
  assert.equal(body.error, "METHOD_NOT_ALLOWED");
});

test("default CORS origin is the psfree site when ALLOWED_ORIGIN is unset", () => {
  const previous = process.env.ALLOWED_ORIGIN;
  try {
    delete process.env.ALLOWED_ORIGIN;
    assert.equal(resolveAllowedOrigin(), "https://psfree.consolecheat.com");
    process.env.ALLOWED_ORIGIN = "https://psfree.consolecheat.com/";
    assert.equal(resolveAllowedOrigin(), "https://psfree.consolecheat.com");
  } finally {
    if (previous === undefined) delete process.env.ALLOWED_ORIGIN;
    else process.env.ALLOWED_ORIGIN = previous;
  }
});
