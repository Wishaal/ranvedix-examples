import crypto from "node:crypto";

/** Max age of a delivery, in seconds. Older ones are rejected to block replays. */
export const TOLERANCE_S = 300;

/**
 * Check a Ranvedix lifecycle webhook. The X-Ranvedix-Signature-256 header is
 * "sha256=" + HMAC-SHA256(secret, "<X-Ranvedix-Timestamp>.<raw body>").
 * Docs: https://ranvedix.com/docs/lifecycle-webhooks
 */
export function isValid(rawBody, timestamp, header, secret, now = Date.now() / 1000) {
  if (!timestamp || !header || !secret) return false;
  if (Math.abs(now - Number(timestamp)) > TOLERANCE_S) return false;
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
