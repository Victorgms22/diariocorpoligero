import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const checkBuyerEmail = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().trim().toLowerCase().email().max(255) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("buyers")
      .select("status")
      .eq("email", data.email)
      .maybeSingle();
    if (error) {
      console.error("checkBuyerEmail failed", error.message);
      return { ok: false as const, reason: "error" as const };
    }
    if (!row) return { ok: false as const, reason: "not_found" as const };
    if (row.status !== "active") return { ok: false as const, reason: "revoked" as const };
    return { ok: true as const };
  });
