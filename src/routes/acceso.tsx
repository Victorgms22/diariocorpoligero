import { createFileRoute } from "@tanstack/react-router";
import { LoginCard } from "@/components/app/LoginCard";

export const Route = createFileRoute("/acceso")({
  validateSearch: (s: Record<string, unknown>): { inactivo?: boolean; bienvenida?: boolean } => {
    const on = (v: unknown) => v === true || v === "true" || v === 1 || v === "1";
    return { ...(on(s["inactivo"]) ? { inactivo: true } : {}), ...(on(s["bienvenida"]) ? { bienvenida: true } : {}) };
  },
  head: () => ({
    meta: [
      { title: "Acceso · Mi Diario Ligero" },
      { name: "description", content: "Entra a Mi Diario Ligero con el correo de tu compra." },
      { property: "og:title", content: "Acceso · Mi Diario Ligero" },
      { property: "og:description", content: "Entra a Mi Diario Ligero con el correo de tu compra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Acceso,
});

function Acceso() {
  const { inactivo, bienvenida } = Route.useSearch();
  return <LoginCard inactive={!!inactivo} welcome={!!bienvenida} />;
}
