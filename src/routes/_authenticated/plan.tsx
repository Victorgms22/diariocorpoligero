import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { Page, Confetti } from "@/components/app/ui";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/_authenticated/plan")({
  head: () => ({ meta: [{ title: "Plan de 7 días · Mi Diario Ligero" }, { name: "description", content: "Tu plan de 7 días." }] }),
  component: Plan,
});

const MEALS = [
  { key: "desayuno", label: "Desayuno" },
  { key: "almuerzo", label: "Almuerzo" },
  { key: "merienda", label: "Merienda" },
  { key: "cena", label: "Cena" },
] as const;

function Plan() {
  const userId = useUserId();
  const qc = useQueryClient();
  const [celebrate, setCelebrate] = useState(0);
  const key = ["plan", userId];
  const { data: checks = [] } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("plan_checks").select("day, meal");
      if (error) throw error;
      return data;
    },
  });
  const has = (day: number, meal: string) => checks.some((c) => c.day === day && c.meal === meal);
  const dayDone = (day: number) => MEALS.every((m) => has(day, m.key));
  const completed = [1, 2, 3, 4, 5, 6, 7].filter(dayDone).length;

  const toggle = useMutation({
    mutationFn: async ({ day, meal, on }: { day: number; meal: string; on: boolean }) => {
      const { error } = on
        ? await supabase.from("plan_checks").insert({ user_id: userId, day, meal })
        : await supabase.from("plan_checks").delete().eq("day", day).eq("meal", meal);
      if (error) throw error;
    },
    onSuccess: async (_d, v) => {
      await qc.invalidateQueries({ queryKey: key });
      const fresh = qc.getQueryData<{ day: number; meal: string }[]>(key) ?? [];
      if (v.on && MEALS.every((m) => fresh.some((c) => c.day === v.day && c.meal === m.key))) {
        setCelebrate(Date.now());
        toast.success(`¡Día completado! 🎉`, { description: `Terminaste el Día ${v.day}.` });
        setTimeout(() => setCelebrate(0), 2600);
      }
    },
    onError: () => toast.error("No pudimos guardar. Inténtalo de nuevo."),
  });

  return (
    <Page title="Plan de 7 días">
      {celebrate > 0 && <Confetti key={celebrate} />}
      <div className="mb-5 rounded-2xl bg-card p-4 shadow-soft">
        <div className="mb-2 flex justify-between font-bold"><span>Tu avance</span><span>{completed}/7</span></div>
        <Progress value={(completed / 7) * 100} className="h-3" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <section key={day} className={`rounded-3xl p-4 shadow-soft ${dayDone(day) ? "bg-secondary" : "bg-card"}`}>
            <h2 className="mb-3 flex items-center justify-between text-lg font-bold">
              Día {day}
              {dayDone(day) && <span className="text-sm font-semibold text-primary">¡Día completado!</span>}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {MEALS.map((m) => {
                const on = has(day, m.key);
                return (
                  <button key={m.key} type="button" role="checkbox" aria-checked={on}
                    onClick={() => toggle.mutate({ day, meal: m.key, on: !on })}
                    className={`flex h-12 items-center gap-2 rounded-xl px-3 text-left font-semibold ${on ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${on ? "border-primary-foreground" : "border-input bg-card"}`}>
                      {on && <Check className="h-4 w-4" />}
                    </span>
                    {m.label}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}
