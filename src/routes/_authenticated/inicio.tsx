import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Droplet, Utensils, Cookie, ShoppingBasket, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { prettyDate, todayStr } from "@/lib/dates";
import { phraseOfDay } from "@/lib/phrases";

export const Route = createFileRoute("/_authenticated/inicio")({
  head: () => ({ meta: [{ title: "Inicio · Mi Diario Ligero" }, { name: "description", content: "Tu resumen de hoy." }] }),
  component: Inicio,
});

function Inicio() {
  const userId = useUserId();
  const today = todayStr();
  const { data } = useQuery({
    queryKey: ["today", userId, today],
    queryFn: async () => {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const [p, m, w, c] = await Promise.all([
        supabase.from("profiles").select("name, water_goal").eq("id", userId).maybeSingle(),
        supabase.from("meals").select("id", { count: "exact", head: true }).eq("eaten_on", today),
        supabase.from("water_logs").select("glasses").eq("log_date", today).maybeSingle(),
        supabase.from("cravings").select("id", { count: "exact", head: true }).gte("craved_at", start.toISOString()),
      ]);
      return { name: p.data?.name ?? "", goal: p.data?.water_goal ?? 8, meals: m.count ?? 0, water: w.data?.glasses ?? 0, cravings: c.count ?? 0 };
    },
  });
  const firstName = (data?.name ?? "").split(" ")[0];
  const empty = data && data.meals === 0 && data.water === 0 && data.cravings === 0;

  return (
    <main className="mx-auto max-w-md px-5 pb-32 pt-8">
      <p className="text-muted-foreground">{prettyDate(new Date())}</p>
      <h1 className="mt-1 text-3xl font-extrabold">¡Hola{firstName ? `, ${firstName}` : ""}! 🌿</h1>
      <p className="mt-3 rounded-2xl bg-secondary p-4 text-lg font-semibold text-secondary-foreground">“{phraseOfDay()}”</p>

      <h2 className="mb-3 mt-7 text-lg font-bold">Tu día</h2>
      <div className="grid grid-cols-3 gap-3">
        <Stat icon={<Utensils className="h-5 w-5" />} value={data?.meals ?? "–"} label="comidas" />
        <Stat icon={<Droplet className="h-5 w-5" />} value={data ? `${data.water}/${data.goal}` : "–"} label="vasos" />
        <Stat icon={<Cookie className="h-5 w-5" />} value={data?.cravings ?? "–"} label="antojos" />
      </div>
      {empty && <p className="mt-4 text-center text-muted-foreground">Aún no registraste nada hoy. ¡Empecemos!</p>}

      <div className="mt-6 space-y-3">
        <CardLink to="/agua" icon={<Droplet className="h-6 w-6" />} title="Agua" text="Suma tus vasos del día" />
        <CardLink to="/antojos" icon={<Cookie className="h-6 w-6" />} title="Antojos" text="Registra y controla tus antojos" />
        <CardLink to="/compras" icon={<ShoppingBasket className="h-6 w-6" />} title="Lista de compras" text="Organiza tu mercado" />
      </div>
    </main>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-2xl bg-card p-3 text-center shadow-soft">
      <div className="mx-auto mb-1 flex justify-center text-primary">{icon}</div>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function CardLink({ to, icon, title, text }: { to: "/agua" | "/antojos" | "/compras"; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-3xl bg-card p-4 shadow-soft">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">{icon}</span>
      <span className="min-w-0"><span className="block text-lg font-bold">{title}</span><span className="block text-sm text-muted-foreground">{text}</span></span>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </Link>
  );
}
