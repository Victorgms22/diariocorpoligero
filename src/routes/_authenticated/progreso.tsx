import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { computeStreak, shortDate, todayStr } from "@/lib/dates";
import { Page, Empty, Disclaimer } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/progreso")({
  head: () => ({ meta: [{ title: "Mi progreso · Mi Diario Ligero" }, { name: "description", content: "Tu progreso y racha." }] }),
  component: Progreso,
});

const num = (s: string) => { const n = parseFloat(s.replace(",", ".")); return Number.isFinite(n) && n > 0 && n < 1000 ? n : null; };

function Progreso() {
  const userId = useUserId();
  const qc = useQueryClient();
  const [date, setDate] = useState(todayStr);
  const [weight, setWeight] = useState(""); const [waist, setWaist] = useState(""); const [hip, setHip] = useState("");
  const [metric, setMetric] = useState<"weight" | "waist" | "hip">("waist");

  const { data } = useQuery({
    queryKey: ["progress", userId],
    queryFn: async () => {
      const since = new Date(); since.setDate(since.getDate() - 120);
      const s = since.toISOString().slice(0, 10);
      const [b, m, w, c] = await Promise.all([
        supabase.from("body_logs").select("*").order("logged_on"),
        supabase.from("meals").select("eaten_on").gte("eaten_on", s),
        supabase.from("water_logs").select("log_date, glasses").gte("log_date", s).gt("glasses", 0),
        supabase.from("cravings").select("craved_at").gte("craved_at", since.toISOString()),
      ]);
      const days = new Set<string>();
      m.data?.forEach((r) => days.add(r.eaten_on));
      w.data?.forEach((r) => days.add(r.log_date));
      c.data?.forEach((r) => { const d = new Date(r.craved_at); days.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`); });
      return { logs: b.data ?? [], streak: computeStreak(days) };
    },
  });
  const add = useMutation({
    mutationFn: async () => {
      const row = { user_id: userId, logged_on: date, weight: num(weight), waist: num(waist), hip: num(hip) };
      if (!row.weight && !row.waist && !row.hip) throw new Error("empty");
      const { error } = await supabase.from("body_logs").insert(row);
      if (error) throw error;
    },
    onSuccess: () => { setWeight(""); setWaist(""); setHip(""); toast.success("Registro guardado"); qc.invalidateQueries({ queryKey: ["progress"] }); },
    onError: (e) => toast.error(e instanceof Error && e.message === "empty" ? "Completa al menos una medida." : "No pudimos guardar. Inténtalo de nuevo."),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("body_logs").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["progress"] }),
  });
  const logs = data?.logs ?? [];
  const chart = logs.filter((l) => l[metric] != null).map((l) => ({ date: shortDate(l.logged_on), value: Number(l[metric]) }));
  const labels = { weight: "Peso (kg)", waist: "Cintura (cm)", hip: "Cadera (cm)" } as const;

  return (
    <Page title="Mi progreso">
      <div className="mb-5 rounded-3xl bg-secondary p-5 text-center text-secondary-foreground">
        <p className="text-5xl font-extrabold">🔥 {data?.streak ?? 0}</p>
        <p className="font-semibold">{data?.streak === 1 ? "día seguido registrando" : "días seguidos registrando"}</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="mb-5 space-y-3 rounded-3xl bg-card p-4 shadow-soft">
        <h2 className="text-lg font-bold">Nuevo registro</h2>
        <p className="text-sm text-muted-foreground">Todas las medidas son opcionales. Anota solo lo que quieras.</p>
        <div className="space-y-1"><Label htmlFor="d">Fecha</Label><Input id="d" type="date" max={todayStr()} value={date} onChange={(e) => setDate(e.target.value)} className="h-12 rounded-xl" /></div>
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1"><Label htmlFor="w">Peso (kg)</Label><Input id="w" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} className="h-12 rounded-xl" /></div>
          <div className="space-y-1"><Label htmlFor="ci">Cintura (cm)</Label><Input id="ci" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} className="h-12 rounded-xl" /></div>
          <div className="space-y-1"><Label htmlFor="ca">Cadera (cm)</Label><Input id="ca" inputMode="decimal" value={hip} onChange={(e) => setHip(e.target.value)} className="h-12 rounded-xl" /></div>
        </div>
        <Button type="submit" disabled={add.isPending} className="h-12 w-full rounded-xl font-bold">Guardar registro</Button>
      </form>

      {logs.length === 0 ? <Empty>Aún no tienes registros. Cuando quieras, anota tu primera medida.</Empty> : (
        <>
          <div className="mb-3 flex gap-2">
            {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
              <button key={k} type="button" aria-pressed={metric === k} onClick={() => setMetric(k)}
                className={`flex-1 rounded-full px-2 py-2 text-sm font-semibold ${metric === k ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{labels[k].split(" ")[0]}</button>
            ))}
          </div>
          <div className="h-56 rounded-3xl bg-card p-3 shadow-soft">
            {chart.length === 0 ? <p className="pt-20 text-center text-muted-foreground">Sin datos de {labels[metric].toLowerCase()}.</p> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" fontSize={12} stroke="var(--muted-foreground)" />
                  <YAxis fontSize={12} stroke="var(--muted-foreground)" domain={["auto", "auto"]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" name={labels[metric]} stroke="var(--primary)" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
          <ul className="mt-4 space-y-2">
            {[...logs].reverse().map((l) => (
              <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-card p-3 text-sm shadow-soft">
                <span className="min-w-0"><strong>{shortDate(l.logged_on)}</strong>{l.weight != null && ` · ${l.weight} kg`}{l.waist != null && ` · cintura ${l.waist} cm`}{l.hip != null && ` · cadera ${l.hip} cm`}</span>
                <button type="button" aria-label="Eliminar registro" onClick={() => remove.mutate(l.id)} className="p-2 text-muted-foreground"><Trash2 className="h-5 w-5" /></button>
              </li>
            ))}
          </ul>
        </>
      )}
      <Disclaimer />
    </Page>
  );
}
