/**
 * End-to-end test against the real PlayStation API using $PSN_NPSSO.
 * TOKEN SAFETY: Never prints or logs any token, cookie, or Authorization header.
 * Read-only: does NOT add anything to cart or buy anything.
 */
import handler from "../api/free-items.js";

const npsso = process.env.PSN_NPSSO;
if (!npsso) {
  console.error("PSN_NPSSO environment variable is not set.");
  process.exit(1);
}

const headers = {};
let statusCode = 0;
let payload = null;

const mockReq = {
  method: "POST",
  headers: { origin: "https://psfree.consolecheat.com" },
  body: { npsso },
};

const mockRes = {
  setHeader(k, v) { headers[k] = v; },
  status(c) { statusCode = c; return this; },
  json(b) { payload = b; return this; },
  end() { return this; },
};

const t0 = Date.now();
await handler(mockReq, mockRes);
const elapsedMs = Date.now() - t0;

console.log(`HTTP ${statusCode} in ${elapsedMs} ms`);
console.log(`CORS Allow-Origin: ${headers["Access-Control-Allow-Origin"]}`);

if (statusCode !== 200) {
  console.log("Error response:", JSON.stringify(payload));
  process.exit(1);
}

const byType = {};
for (const item of payload.items || []) {
  byType[item.type] = (byType[item.type] || 0) + 1;
}

console.log(`Account: ${payload.onlineId} | Region: ${payload.region} | Locale: ${payload.locale}`);
console.log(`Total unowned free items: ${payload.count}`);
console.log("By type:", JSON.stringify(byType));
console.log("Sample items (up to 10):");
for (const item of (payload.items || []).slice(0, 10)) {
  console.log(`  [${item.type}] ${item.name} (${item.productId}) -> ${item.storeUrl}`);
}
