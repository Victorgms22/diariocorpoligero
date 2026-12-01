import { createHmac, timingSafeEqual } from "crypto";

export const MAX_SKEW_MS = 5 * 60 * 1000;

/** Verifies X-Cakto-Signature ("v1=<hex>") = HMAC-SHA256(secret, "{timestamp}.{rawBody}"). */
export function verifyCaktoSignature(opts: {
  secret: string;
  timestamp: string | null;
  signature: string | null;
  rawBody: string;
  now?: number;
}): boolean {
  const { secret, timestamp, signature, rawBody } = opts;
  if (!secret || !timestamp || !signature) return false;
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;
  const tsMs = tsNum > 1e12 ? tsNum : tsNum * 1000;
  const now = opts.now ?? Date.now();
  if (Math.abs(now - tsMs) > MAX_SKEW_MS) return false;
  const provided = signature.trim().replace(/^v1=/, "");
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function normalizeItems(data: unknown): Record<string, unknown>[] {
  const arr = Array.isArray(data) ? data : data ? [data] : [];
  return arr.filter((x): x is Record<string, unknown> => !!x && typeof x === "object");
}

export type BuyerAction = "activate" | "revoke" | "none";
export function actionForEvent(event: string): BuyerAction {
  if (event === "purchase_approved") return "activate";
  if (event === "refund" || event === "chargeback") return "revoke";
  return "none";
}
