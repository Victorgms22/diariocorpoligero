import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, Utensils, Droplet, Cookie, ShoppingBasket, Flame, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PhoneMockup } from "@/components/app/PhoneMockup";
import { CaktoUpsellButtons } from "@/components/app/CaktoUpsellButtons";
import { LoginForm, SUPPORT_EMAIL } from "@/components/app/LoginCard";
import { DISCLAIMER } from "@/components/app/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mi Diario Ligero · Lleva tu método contigo" },
      { name: "description", content: "La app para aplicar el Método Cuerpo Ligero: plan de 7 días, comidas, agua, antojos y progreso." },
      { property: "og:title", content: "Mi Diario Ligero · Lleva tu método contigo" },
      { property: "og:description", content: "La app para aplicar el Método Cuerpo Ligero desde tu celular." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Oferta,
});

const BENEFITS = [
  { i: CalendarCheck, t: "Plan de 7 días con check diario" },
  { i: Utensils, t: "Registro de comidas en segundos" },
  { i: Droplet, t: "Contador de agua" },
  { i: Cookie, t: "Control de antojos" },
  { i: ShoppingBasket, t: "Lista de compras" },
  { i: Flame, t: "Tu progreso y racha 🔥" },
];

function Oferta() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {signedIn ? (
        <div className="bg-secondary px-4 py-3 text-center">
          <Button asChild className="rounded-xl font-bold"><Link to="/inicio">Ir a mi app</Link></Button>
        </div>
      ) : (
        <div className="bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground">
          ✅ ¡Tu compra fue aprobada! Revisa tu correo para acceder a tu guía.
        </div>
      )}
      <main className="mx-auto max-w-md px-5 pb-12 pt-8 text-center">
        <h1 className="text-3xl font-extrabold leading-tight">Espera… lleva tu Método Cuerpo Ligero contigo, todos los días</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Mi Diario Ligero es la app que te ayuda a aplicar el método: sigue tu plan de 7 días, registra comidas, agua y antojos, y mira tu progreso desde el celular.
        </p>
        <div className="my-8"><PhoneMockup /></div>
        <ul className="space-y-3 text-left">
          {BENEFITS.map(({ i: I, t }) => (
            <li key={t} className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><I className="h-5 w-5" /></span>
              <span className="font-semibold">{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 rounded-3xl bg-card p-6 shadow-soft">
          <p className="text-lg">Acceso de por vida por solo</p>
          <p className="text-5xl font-extrabold text-primary">US$ 9,90</p>
          <p className="mt-1 text-muted-foreground">pago único · sin mensualidades</p>
          <div className="mt-5"><CaktoUpsellButtons /></div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="h-5 w-5 shrink-0 text-primary" /> Garantía de 7 días: si no te sirve, te devolvemos tu dinero.
          </p>
        </div>
        <hr className="my-10" />
        <h2 className="mb-4 text-2xl font-extrabold">¿Ya tienes acceso a la app?</h2>
        <div className="text-left"><LoginForm /></div>
        <footer className="mt-10 space-y-2 text-xs text-muted-foreground">
          <p>{DISCLAIMER}</p>
          <p><a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>Soporte</a></p>
        </footer>
      </main>
    </div>
  );
}
