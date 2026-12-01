import { createFileRoute } from "@tanstack/react-router";
import { LoginCard } from "@/components/app/LoginCard";

export const Route = createFileRoute("/acceso")({
  validateSearch: (s: Record<string, unknown>): { inactivo?: boolean } =>
    s["inactivo"] === true || s["inactivo"] === "true" ? { inactivo: true } : {},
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
  const { inactivo } = Route.useSearch();
  return <LoginCard inactive={!!inactivo} />;
}
