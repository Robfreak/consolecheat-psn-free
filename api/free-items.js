import { PsnApiError, findUnownedFreeItems } from "../lib/psn.js";

/**
 * CORS configuration:
 * Set ALLOWED_ORIGIN in Vercel Project Settings -> Environment Variables
 * ("https://psfree.consolecheat.com"). Lennart: this is the frontend domain; frontend and API are served same-origin.
 * Only this exact origin is allowed to call /api/free-items from a browser.
 */
const DEFAULT_ALLOWED_ORIGIN = "https://psfree.consolecheat.com";

export function resolveAllowedOrigin() {
  const configured = process.env.ALLOWED_ORIGIN;
  if (typeof configured === "string" && configured.trim()) {
    return configured.trim().replace(/\/+$/, "");
  }
  return DEFAULT_ALLOWED_ORIGIN;
}

/**
 * RATE LIMITING NOTE (REQUIRED BEFORE PUBLIC LAUNCH):
 * This function calls Sony's OAuth and PlayStation Store endpoints per request.
 * Before exposing it publicly on psfree.consolecheat.com, add per-IP rate limiting
 * (e.g. Vercel Firewall WAF rate-limit rule on /api/free-items, or Upstash
 * Redis @upstash/ratelimit: ~5 requests / 10 minutes per IP) to prevent abuse
 * and avoid Sony 429 blocks on the Vercel egress IPs.
 */

function applyCorsHeaders(req, res) {
  const allowedOrigin = resolveAllowedOrigin();
  const requestOrigin = req.headers?.origin;
  if (requestOrigin && requestOrigin === allowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store, max-age=0");
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    if (chunks.reduce((n, c) => n + c.length, 0) > 8192) {
      throw new PsnApiError("PAYLOAD_TOO_LARGE", 413, "Request body too large.");
    }
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  applyCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({
      error: "METHOD_NOT_ALLOWED",
      message: "Use POST with a JSON body { npsso }.",
    });
    return;
  }

  try {
    const body = await readJsonBody(req);
    if (!body || typeof body !== "object") {
      res.status(400).json({
        error: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      });
      return;
    }

    // TOKEN SAFETY: Never log req.body or body.npsso.
    const result = await findUnownedFreeItems(body.npsso);
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof PsnApiError) {
      res.status(err.status).json({
        error: err.code,
        message: err.message,
      });
      return;
    }
    res.status(502).json({
      error: "UPSTREAM_ERROR",
      message: "Unexpected error while querying PlayStation Store.",
    });
  }
}
