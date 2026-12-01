import { createFileRoute } from "@tanstack/react-router";
import { actionForEvent, normalizeItems, verifyCaktoSignature } from "@/lib/cakto";

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});
const str = (v: unknown): string | null => (typeof v === "string" && v.length > 0 ? v.slice(0, 500) : typeof v === "number" ? String(v) : null);

export const Route = createFileRoute("/api/public/cakto-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["CAKTO_WEBHOOK_SECRET"] ?? "";
        const productId = process.env["CAKTO_PRODUCT_ID"] ?? "47abffcd-0d6c-4054-80a8-58f9f759dd6f";
        const raw = await request.text();
        const ok = verifyCaktoSignature({
          secret,
          timestamp: request.headers.get("x-cakto-timestamp"),
          signature: request.headers.get("x-cakto-signature"),
          rawBody: raw,
        });
        if (!ok) return new Response("Firma inválida", { status: 401 });

        let body: Obj;
        try {
          body = obj(JSON.parse(raw));
        } catch {
          return new Response("JSON inválido", { status: 400 });
        }
        const event = str(body["event"]) ?? "unknown";
        const items = normalizeItems(body["data"]);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        for (const item of items) {
          const product = obj(item["product"]);
          if (str(product["id"]) !== productId) continue;
          const orderId = str(item["id"]);
          if (!orderId) continue;

          // Idempotency: unique (cakto_order_id, event)
          const { error: evErr } = await supabaseAdmin
            .from("webhook_events")
            .insert({ cakto_order_id: orderId, event, raw: item as never });
          if (evErr) {
            if (evErr.code === "23505") continue;
            console.error("webhook_events insert failed", evErr.message);
            return new Response("error", { status: 500 });
          }

          const customer = obj(item["customer"]);
          const email = str(customer["email"])?.trim().toLowerCase();
          const action = actionForEvent(event);
          if (!email || action === "none") continue;

          if (action === "activate") {
            const { error } = await supabaseAdmin.from("buyers").upsert(
              {
                email,
                name: str(customer["name"]),
                phone: str(customer["phone"]),
                cakto_order_id: orderId,
                cakto_ref_id: str(item["refId"]),
                product_id: productId,
                status: "active",
                purchased_at: str(item["paidAt"]) ?? new Date().toISOString(),
                revoked_at: null,
              },
              { onConflict: "email" },
            );
            if (error) console.error("buyer upsert failed", error.message);
            // Welcome email: sent once an email sender domain is configured.
          } else {
            const { error } = await supabaseAdmin
              .from("buyers")
              .update({ status: "revoked", revoked_at: new Date().toISOString() })
              .eq("email", email);
            if (error) console.error("buyer revoke failed", error.message);
          }
        }
        return Response.json({ ok: true });
      },
    },
  },
});
