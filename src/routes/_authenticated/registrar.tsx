import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { prettyDate, toDateStr } from "@/lib/dates";
import { Page, Empty, Scale } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const Route = createFileRoute("/_authenticated/registrar")({
  head: () => ({ meta: [{ title: "Registro de comidas · Mi Diario Ligero" }, { name: "description", content: "Registra tus comidas." }] }),
  component: Registrar,
});

const TYPES = [
  { key: "desayuno", label: "Desayuno" }, { key: "almuerzo", label: "Almuerzo" },
  { key: "merienda", label: "Merienda" }, { key: "cena", label: "Cena" }, { key: "snack", label: "Snack" },
] as const;
const FEELINGS = [{ key: "bien", emoji: "😊", label: "Bien" }, { key: "normal", emoji: "😐", label: "Normal" }, { key: "mal", emoji: "😞", label: "Mal" }] as const;

type Meal = { id: string; meal_type: string; description: string; feeling: string | null; satiety: number | null; photo_path: string | null; eaten_on: string };

function Registrar() {
  const userId = useUserId();
  const qc = useQueryClient();
  const [date, setDate] = useState(() => new Date());
  const day = toDateStr(date);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Meal | null>(null);
  const key = ["meals", userId, day];

  const { data: meals = [], isLoading } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("meals").select("*").eq("eaten_on", day).order("created_at");
      if (error) throw error;
      const paths = data.map((m) => m.photo_path).filter((p): p is string => !!p);
      const urls: Record<string, string> = {};
      if (paths.length) {
        const { data: signed } = await supabase.storage.from("meal-photos").createSignedUrls(paths, 3600);
        signed?.forEach((s) => { if (s.path && s.signedUrl) urls[s.path] = s.signedUrl; });
      }
      return data.map((m) => ({ ...m, photoUrl: m.photo_path ? urls[m.photo_path] : undefined }));
    },
  });
  const remove = useMutation({
    mutationFn: async (m: Meal) => {
      const { error } = await supabase.from("meals").delete().eq("id", m.id);
      if (error) throw error;
      if (m.photo_path) await supabase.storage.from("meal-photos").remove([m.photo_path]);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meals"] }); qc.invalidateQueries({ queryKey: ["today"] }); toast.success("Comida eliminada"); },
    onError: () => toast.error("No pudimos eliminar. Inténtalo de nuevo."),
  });
  const shift = (n: number) => setDate((d) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; });
  const isToday = day === toDateStr(new Date());

  return (
    <Page title="Registro de comidas">
      <div className="mb-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-card p-2 shadow-soft">
        <button type="button" aria-label="Día anterior" onClick={() => shift(-1)} className="p-2"><ChevronLeft className="h-6 w-6" /></button>
        <span className="truncate text-center font-bold">{isToday ? "Hoy" : prettyDate(date)}</span>
        <button type="button" aria-label="Día siguiente" disabled={isToday} onClick={() => shift(1)} className="p-2 disabled:opacity-30"><ChevronRight className="h-6 w-6" /></button>
      </div>
      <Button onClick={() => { setEditing(null); setOpen(true); }} className="mb-5 h-14 w-full rounded-2xl text-lg font-bold">
        <Plus className="h-6 w-6" /> Registrar comida
      </Button>
      {!isLoading && meals.length === 0 ? (
        <Empty>{isToday ? "Aún no registraste nada hoy. ¡Empecemos!" : "No hay comidas registradas este día."}</Empty>
      ) : (
        <ul className="space-y-3">
          {meals.map((m) => (
            <li key={m.id} className="rounded-3xl bg-card p-4 shadow-soft">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold uppercase text-primary">{TYPES.find((t) => t.key === m.meal_type)?.label}</p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-base">{m.description}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {m.feeling && <>{FEELINGS.find((f) => f.key === m.feeling)?.emoji} </>}
                    {m.satiety && <>Saciedad {m.satiety}/5</>}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" aria-label="Editar" onClick={() => { setEditing(m); setOpen(true); }} className="p-2 text-muted-foreground"><Pencil className="h-5 w-5" /></button>
                  <button type="button" aria-label="Eliminar" onClick={() => { if (confirm("¿Eliminar esta comida?")) remove.mutate(m); }} className="p-2 text-muted-foreground"><Trash2 className="h-5 w-5" /></button>
                </div>
              </div>
              {m.photoUrl && <img src={m.photoUrl} alt="Foto de la comida" loading="lazy" className="mt-3 aspect-video w-full rounded-2xl object-cover" />}
            </li>
          ))}
        </ul>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-3xl">
          <SheetHeader><SheetTitle className="text-xl">{editing ? "Editar comida" : "Registrar comida"}</SheetTitle></SheetHeader>
          {open && <MealForm key={editing?.id ?? "new"} userId={userId} day={day} meal={editing} onDone={() => setOpen(false)} />}
        </SheetContent>
      </Sheet>
    </Page>
  );
}

function MealForm({ userId, day, meal, onDone }: { userId: string; day: string; meal: Meal | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [type, setType] = useState(meal?.meal_type ?? "desayuno");
  const [desc, setDesc] = useState(meal?.description ?? "");
  const [feeling, setFeeling] = useState<string | null>(meal?.feeling ?? null);
  const [satiety, setSatiety] = useState(meal?.satiety ?? 3);
  const [file, setFile] = useState<File | null>(null);
  const save = useMutation({
    mutationFn: async () => {
      let photo_path = meal?.photo_path ?? null;
      if (file) {
        const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().slice(0, 5);
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("meal-photos").upload(path, file, { contentType: file.type });
        if (error) throw error;
        if (meal?.photo_path) await supabase.storage.from("meal-photos").remove([meal.photo_path]);
        photo_path = path;
      }
      const row = { meal_type: type, description: desc.trim().slice(0, 1000), feeling, satiety, photo_path };
      const { error } = meal
        ? await supabase.from("meals").update(row).eq("id", meal.id)
        : await supabase.from("meals").insert({ ...row, user_id: userId, eaten_on: day });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meals"] }); qc.invalidateQueries({ queryKey: ["today"] }); toast.success("¡Comida guardada!"); onDone(); },
    onError: () => toast.error("No pudimos guardar. Inténtalo de nuevo."),
  });
  return (
    <form className="space-y-5 px-4 pb-6" onSubmit={(e) => { e.preventDefault(); if (desc.trim()) save.mutate(); }}>
      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button key={t.key} type="button" onClick={() => setType(t.key)} aria-pressed={type === t.key}
            className={`rounded-full px-4 py-2 font-semibold ${type === t.key ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{t.label}</button>
        ))}
      </div>
      <div className="space-y-2">
        <Label htmlFor="desc" className="text-base">¿Qué comiste?</Label>
        <Textarea id="desc" required value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ej.: ensalada con pollo y aguacate" className="min-h-24 rounded-xl text-base" />
      </div>
      <div className="space-y-2">
        <p className="text-base font-medium">¿Cómo te sentiste después?</p>
        <div className="flex gap-3">
          {FEELINGS.map((f) => (
            <button key={f.key} type="button" aria-label={f.label} aria-pressed={feeling === f.key} onClick={() => setFeeling(f.key)}
              className={`h-14 flex-1 rounded-2xl text-3xl ${feeling === f.key ? "bg-secondary ring-2 ring-primary" : "bg-muted"}`}>{f.emoji}</button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-base font-medium">Nivel de saciedad (1 = con hambre, 5 = muy llena)</p>
        <Scale value={satiety} onChange={setSatiety} label="Nivel de saciedad" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="photo" className="text-base">Foto (opcional)</Label>
        <input id="photo" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm" />
      </div>
      <Button type="submit" disabled={save.isPending} className="h-12 w-full rounded-xl text-base font-bold">{save.isPending ? "Guardando..." : "Guardar"}</Button>
    </form>
  );
}
