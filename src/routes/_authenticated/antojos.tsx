import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { startOfWeekMonday } from "@/lib/dates";
import { Page, Empty, Scale } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/antojos")({
  head: () => ({ meta: [{ title: "Antojos · Mi Diario Ligero" }, { name: "description", content: "Registra tus antojos." }] }),
  component: Antojos,
});

function nowLocalTime() { return format(new Date(), "HH:mm"); }

function Antojos() {
  const userId = useUserId();
  const qc = useQueryClient();
  const key = ["cravings", userId];
  const [craving, setCraving] = useState("");
  const [time, setTime] = useState(nowLocalTime);
  const [intensity, setIntensity] = useState(3);
  const [controlled, setControlled] = useState<boolean | null>(null);
  const [alt, setAlt] = useState("");
  const { data: items = [] } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const since = new Date(); since.setDate(since.getDate() - 30);
      const { data, error } = await supabase.from("cravings").select("*").gte("craved_at", since.toISOString()).order("craved_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const weekStart = startOfWeekMonday();
  const weekControlled = items.filter((i) => i.controlled && new Date(i.craved_at) >= weekStart).length;
  const weekTotal = items.filter((i) => new Date(i.craved_at) >= weekStart).length;

  const add = useMutation({
    mutationFn: async () => {
      const [h, m] = time.split(":").map(Number);
      const at = new Date(); at.setHours(h ?? 0, m ?? 0, 0, 0);
      const { error } = await supabase.from("cravings").insert({
        user_id: userId, craving: craving.trim().slice(0, 200), craved_at: at.toISOString(),
        intensity, controlled: !!controlled, alternative: alt.trim().slice(0, 300) || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(controlled ? "¡Bien hecho! 💪" : "Registrado. Mañana es otra oportunidad 🌱");
      setCraving(""); setAlt(""); setControlled(null); setIntensity(3); setTime(nowLocalTime());
      qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ["today"] });
    },
    onError: () => toast.error("No pudimos guardar. Inténtalo de nuevo."),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("cravings").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ["today"] }); },
  });

  return (
    <Page title="Antojos" back>
      <div className="mb-5 rounded-3xl bg-secondary p-5 text-center text-secondary-foreground">
        <p className="text-5xl font-extrabold">{weekControlled}</p>
        <p className="font-semibold">antojos controlados esta semana{weekTotal > 0 ? ` (de ${weekTotal})` : ""}</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (craving.trim() && controlled !== null) add.mutate(); }} className="mb-6 space-y-4 rounded-3xl bg-card p-4 shadow-soft">
        <div className="space-y-2"><Label htmlFor="cr" className="text-base">¿Qué se te antojó?</Label>
          <Input id="cr" required value={craving} onChange={(e) => setCraving(e.target.value)} placeholder="Ej.: chocolate" className="h-12 rounded-xl text-base" /></div>
        <div className="space-y-2"><Label htmlFor="hr" className="text-base">Hora</Label>
          <Input id="hr" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-12 rounded-xl text-base" /></div>
        <div className="space-y-2"><p className="text-base font-medium">Intensidad</p><Scale value={intensity} onChange={setIntensity} label="Intensidad" /></div>
        <div className="space-y-2"><p className="text-base font-medium">¿Lo controlé?</p>
          <div className="flex gap-2">
            {[{ v: true, l: "Sí" }, { v: false, l: "No" }].map((o) => (
              <button key={o.l} type="button" aria-pressed={controlled === o.v} onClick={() => setControlled(o.v)}
                className={`h-12 flex-1 rounded-xl font-bold ${controlled === o.v ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{o.l}</button>
            ))}
          </div></div>
        <div className="space-y-2"><Label htmlFor="alt" className="text-base">¿Qué hice en su lugar? (opcional)</Label>
          <Input id="alt" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Ej.: tomé un té y salí a caminar" className="h-12 rounded-xl text-base" /></div>
        <Button type="submit" disabled={add.isPending || !craving.trim() || controlled === null} className="h-12 w-full rounded-xl text-base font-bold">Registrar antojo</Button>
      </form>
      {items.length === 0 ? <Empty>Aún no registraste antojos. ¡Tú puedes!</Empty> : (
        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-card p-3 shadow-soft">
              <div className="min-w-0">
                <p className="truncate font-bold">{i.controlled ? "✅" : "🌱"} {i.craving}</p>
                <p className="text-sm text-muted-foreground">{format(new Date(i.craved_at), "EEE d MMM, HH:mm", { locale: es })} · intensidad {i.intensity}/5</p>
                {i.alternative && <p className="text-sm">En su lugar: {i.alternative}</p>}
              </div>
              <button type="button" aria-label="Eliminar antojo" onClick={() => remove.mutate(i.id)} className="p-2 text-muted-foreground"><Trash2 className="h-5 w-5" /></button>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
