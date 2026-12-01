import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mi Diario Ligero" },
      { name: "description", content: "Tu diario del Método Cuerpo Ligero: plan, comidas, agua y antojos." },
      { property: "og:title", content: "Mi Diario Ligero" },
      { property: "og:description", content: "Tu diario del Método Cuerpo Ligero: plan, comidas, agua y antojos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/inicio" });
  },
});
