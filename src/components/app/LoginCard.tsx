import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Leaf, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { checkBuyerEmail } from "@/lib/access.functions";

export const SUPPORT_EMAIL = "pawhavenhousepets@gmail.com";
export const BUY_URL = "https://pay.cakto.com.br/5mu6vbx";

export function LoginCard({ inactive = false, welcome = false }: { inactive?: boolean; welcome?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-sm">
        {welcome && (
          <div className="mb-5 rounded-2xl bg-secondary p-4 font-semibold text-secondary-foreground">
            🎉 ¡Listo! Tu acceso fue activado. Entra con el mismo correo de tu compra.
          </div>
        )}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-primary">
            <Leaf className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-foreground">Mi Diario Ligero</h1>
          <p className="mt-2 text-muted-foreground">Tu compañera del Método Cuerpo Ligero</p>
        </div>
        {inactive && (
          <div className="mb-5 rounded-2xl bg-accent p-4 text-accent-foreground">
            Tu acceso no está activo. Si crees que es un error, escríbenos a{" "}
            <a className="font-bold underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </div>
        )}
        <LoginForm activating={welcome} />
      </div>
    </div>
  );
}

export function LoginForm({ activating = false }: { activating?: boolean }) {
  const check = useServerFn(checkBuyerEmail);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "not_found" | "error">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await check({ data: { email } });
      if (!res.ok) {
        setState(res.reason === "error" ? "error" : "not_found");
        return;
      }
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: `${window.location.origin}/inicio` },
      });
      setState(error ? "error" : "sent");
    } catch {
      setState("error");
    }
  }

  return (
        <div className="rounded-3xl bg-card p-6 shadow-soft">
          {state === "sent" ? (
            <div className="text-center">
              <Mail className="mx-auto mb-3 h-10 w-10 text-primary" />
              <h2 className="text-xl font-bold">¡Revisa tu correo!</h2>
              <p className="mt-2 text-muted-foreground">
                Te enviamos un enlace de acceso a <strong>{email}</strong>. Ábrelo desde este mismo teléfono.
              </p>
              <Button variant="ghost" className="mt-4" onClick={() => setState("idle")}>Usar otro correo</Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-base">Correo electrónico</Label>
                <Input id="email" type="email" required autoComplete="email" inputMode="email"
                  placeholder="tucorreo@ejemplo.com" value={email}
                  onChange={(e) => { setEmail(e.target.value); if (state !== "sending") setState("idle"); }}
                  className="h-12 rounded-xl text-base" />
                <p className="text-sm text-muted-foreground">Usa el mismo correo de tu compra.</p>
              </div>
              <Button type="submit" disabled={state === "sending"} className="h-12 w-full rounded-xl text-base font-bold">
                {state === "sending" ? "Enviando..." : "Enviar enlace de acceso"}
              </Button>
              {state === "not_found" && activating && (
                <div role="alert" className="space-y-3 rounded-2xl bg-muted p-4 text-sm">
                  <p>Estamos activando tu acceso, intenta de nuevo en 1 minuto.</p>
                  <Button type="submit" variant="secondary" className="w-full rounded-xl">Intentar de nuevo</Button>
                </div>
              )}
              {state === "not_found" && !activating && (
                <div role="alert" className="space-y-3 rounded-2xl bg-muted p-4 text-sm">
                  <p>No encontramos una compra con este correo. Usa el mismo correo de tu compra o escríbenos a{" "}
                    <a className="font-bold underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
                  <Button asChild variant="secondary" className="w-full rounded-xl">
                    <a href={BUY_URL} target="_blank" rel="noopener noreferrer">Comprar acceso</a>
                  </Button>
                </div>
              )}
              {state === "error" && (
                <p role="alert" className="text-sm text-destructive">Ocurrió un error. Inténtalo de nuevo en unos minutos.</p>
              )}
            </form>
          )}
        </div>
  );
}
