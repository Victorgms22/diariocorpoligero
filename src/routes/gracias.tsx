import { createFileRoute } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/gracias")({
  head: () => ({
    meta: [
      { title: "¡Gracias por tu compra! · Mi Diario Ligero" },
      { name: "description", content: "Revisa tu correo para acceder a tu Método Cuerpo Ligero." },
      { property: "og:title", content: "¡Gracias por tu compra!" },
      { property: "og:description", content: "Revisa tu correo para acceder a tu Método Cuerpo Ligero." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Gracias,
});

function Gracias() {
  const back = () => { window.location.href = "/" + window.location.search; };
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-primary"><Heart className="h-8 w-8" /></div>
      <h1 className="text-3xl font-extrabold">¡Gracias por tu compra!</h1>
      <p className="mt-4 max-w-sm text-lg text-muted-foreground">
        Revisa tu correo (y la carpeta de spam) para acceder a tu Método Cuerpo Ligero.
      </p>
      <Button variant="ghost" size="sm" className="mt-8 text-muted-foreground underline" onClick={back}>
        Cambié de opinión, quiero la app
      </Button>
    </main>
  );
}
