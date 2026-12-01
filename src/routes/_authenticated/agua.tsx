import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { todayStr } from "@/lib/dates";
import { Page } from "@/components/app/ui";

export const Route = createFileRoute("/_authenticated/agua")({
  head: () => ({ meta: [{ title: "Agua · Mi Diario Ligero" }, { name: "description", content: "Tu contador de agua." }] }),
  component: Agua,
});

function Agua() {
  const userId = useUserId();
  const qc = useQueryClient();
  const today = todayStr();
  const key = ["water", userId, today];
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const [w, p] = await Promise.all([
        supabase.from("water_logs").select("glasses").eq("log_date", today).maybeSingle(),
        supabase.from("profiles").select("water_goal").eq("id", userId).maybeSingle(),
      ]);
      return { glasses: w.data?.glasses ?? 0, goal: p.data?.water_goal ?? 8 };
    },
  });
  const save = useMutation({
    mutationFn: async (glasses: number) => {
      const { error } = await supabase.from("water_logs").upsert({ user_id: userId, log_date: today, glasses });
      if (error) throw error;
    },
    onMutate: (glasses) => qc.setQueryData(key, (old: typeof data) => (old ? { ...old, glasses } : old)),
    onSettled: () => qc.invalidateQueries({ queryKey: ["today"] }),
    onError: () => { toast.error("No pudimos guardar. Inténtalo de nuevo."); qc.invalidateQueries({ queryKey: key }); },
  });
  const setGoal = useMutation({
    mutationFn: async (goal: number) => {
      const { error } = await supabase.from("profiles").update({ water_goal: goal }).eq("id", userId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
  const glasses = data?.glasses ?? 0;
  const goal = data?.goal ?? 8;

  return (
    <Page title="Agua" back>
      <div className="rounded-3xl bg-card p-6 text-center shadow-soft">
        <p className="text-muted-foreground">Vasos de hoy</p>
        <p className="my-2 text-6xl font-extrabold text-primary">{glasses}<span className="text-2xl text-muted-foreground">/{goal}</span></p>
        <div className="my-4 flex flex-wrap justify-center gap-1 text-2xl" aria-hidden>
          {Array.from({ length: Math.max(goal, glasses) }, (_, i) => <span key={i} className={i < glasses ? "" : "opacity-25"}>💧</span>)}
        </div>
        {glasses >= goal && <p className="mb-3 font-bold text-primary">¡Meta del día cumplida! 🎉</p>}
        <div className="flex justify-center gap-6">
          <button type="button" aria-label="Quitar un vaso" disabled={glasses === 0} onClick={() => save.mutate(glasses - 1)}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-muted disabled:opacity-40"><Minus className="h-9 w-9" /></button>
          <button type="button" aria-label="Sumar un vaso" onClick={() => save.mutate(glasses + 1)}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft"><Plus className="h-9 w-9" /></button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-card p-4 shadow-soft">
        <span className="font-bold">Meta diaria</span>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Bajar meta" className="h-10 w-10 rounded-full bg-muted font-bold" disabled={goal <= 1} onClick={() => setGoal.mutate(goal - 1)}>−</button>
          <span className="w-8 text-center text-xl font-bold">{goal}</span>
          <button type="button" aria-label="Subir meta" className="h-10 w-10 rounded-full bg-muted font-bold" disabled={goal >= 30} onClick={() => setGoal.mutate(goal + 1)}>+</button>
        </div>
      </div>
    </Page>
  );
}
