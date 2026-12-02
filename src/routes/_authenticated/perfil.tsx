import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LifeBuoy, LogOut } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { Page, Disclaimer } from "@/components/app/ui";
import { SUPPORT_EMAIL } from "@/components/app/LoginCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({ meta: [{ title: "Perfil · Mi Diario Ligero" }, { name: "description", content: "Tu perfil." }] }),
  component: Perfil,
});

function Perfil() {
  const userId = useUserId();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const [{ data: p }, { data: u }] = await Promise.all([
        supabase.from("profiles").select("name, water_goal").eq("id", userId).maybeSingle(),
        supabase.auth.getUser(),
      ]);
      return { name: p?.name ?? "", goal: p?.water_goal ?? 8, email: u.user?.email ?? "" };
    },
  });
  const [name, setName] = useState(""); const [goal, setGoal] = useState(8);
  useEffect(() => { if (data) { setName(data.name); setGoal(data.goal); } }, [data]);
  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("profiles").upsert({ id: userId, name: name.trim().slice(0, 80), water_goal: Math.min(30, Math.max(1, goal)) });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Perfil guardado"); qc.invalidateQueries(); },
    onError: () => toast.error("No pudimos guardar. Inténtalo de nuevo."),
  });
  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/acceso", replace: true });
  }
  return (
    <Page title="Perfil">
      <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="space-y-4 rounded-3xl bg-card p-5 shadow-soft">
        {data?.email && <p className="text-sm text-muted-foreground">{data.email}</p>}
        <div className="space-y-2"><Label htmlFor="n" className="text-base">Nombre</Label>
          <Input id="n" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl text-base" /></div>
        <div className="space-y-2"><Label htmlFor="g" className="text-base">Meta de agua (vasos por día)</Label>
          <Input id="g" type="number" min={1} max={30} value={goal} onChange={(e) => setGoal(Number(e.target.value) || 1)} className="h-12 rounded-xl text-base" /></div>
        <Button type="submit" disabled={save.isPending} className="h-12 w-full rounded-xl text-base font-bold">Guardar</Button>
      </form>
      <div className="mt-5 space-y-3">
        <Button asChild variant="secondary" className="h-12 w-full rounded-xl text-base">
          <a href={`mailto:${SUPPORT_EMAIL}`}><LifeBuoy className="h-5 w-5" /> Soporte</a>
        </Button>
        <Button variant="outline" onClick={signOut} className="h-12 w-full rounded-xl text-base"><LogOut className="h-5 w-5" /> Cerrar sesión</Button>
      </div>
      <Disclaimer />
    </Page>
  );
}
