import { describe, it, expect } from "vitest";
import { createHmac } from "crypto";
import { verifyCaktoSignature, normalizeItems, actionForEvent } from "@/lib/cakto";
import { computeStreak } from "@/lib/dates";

const secret = "s3cret";
const body = '{"event":"purchase_approved","data":{}}';
const now = 1_760_000_000_000;
const ts = String(now / 1000);
const sig = "v1=" + createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");

describe("cakto signature", () => {
  it("accepts a valid signature", () => {
    expect(verifyCaktoSignature({ secret, timestamp: ts, signature: sig, rawBody: body, now })).toBe(true);
  });
  it("rejects a tampered body", () => {
    expect(verifyCaktoSignature({ secret, timestamp: ts, signature: sig, rawBody: body + " ", now })).toBe(false);
  });
  it("rejects timestamps older than 5 minutes", () => {
    expect(verifyCaktoSignature({ secret, timestamp: ts, signature: sig, rawBody: body, now: now + 5 * 60 * 1000 + 1 })).toBe(false);
  });
});

describe("cakto payload", () => {
  it("normalizes object or array data", () => {
    expect(normalizeItems({ id: "a" })).toHaveLength(1);
    expect(normalizeItems([{ id: "a" }, { id: "b" }])).toHaveLength(2);
  });
  it("maps events to buyer actions", () => {
    expect(actionForEvent("purchase_approved")).toBe("activate");
    expect(actionForEvent("refund")).toBe("revoke");
    expect(actionForEvent("chargeback")).toBe("revoke");
    expect(actionForEvent("boleto_gerado")).toBe("none");
  });
});

describe("streak", () => {
  it("counts consecutive days ending today or yesterday", () => {
    const today = new Date(2026, 0, 10);
    expect(computeStreak(new Set(["2026-01-10", "2026-01-09", "2026-01-07"]), today)).toBe(2);
    expect(computeStreak(new Set(["2026-01-09", "2026-01-08"]), today)).toBe(2);
    expect(computeStreak(new Set(["2026-01-05"]), today)).toBe(0);
  });
});
