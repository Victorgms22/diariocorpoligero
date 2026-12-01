import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserId } from "@/hooks/use-user";
import { Page, Empty } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/compras")({
  head: () => ({ meta: [{ title: "Lista de compras · Mi Diario Ligero" }, { name: "description", content: "Tu lista de compras." }] }),
  component: Compras,
});

const CATS = [
  { key: "frutas", label: "Frutas y verduras" },
  { key: "proteinas", label: "Proteínas" },
  { key: "granos", label: "Granos" },
  { key: "lacteos", label: "Lácteos" },
  { key: "otros", label: "Otros" },
] as const;

function Compras() {
  const userId = useUserId();
  const qc = useQueryClient();
  const key = ["shopping", userId];
  const [name, setName] = useState("");
  const [cat, setCat] = useState<string>("frutas");
  const { data: items = [] } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase.from("shopping_items").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const done = () => qc.invalidateQueries({ queryKey: key });
  const onErr = () => toast.error("No pudimos guardar. Inténtalo de nuevo.");
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("shopping_items").insert({ user_id: userId, name: name.trim().slice(0, 120), category: cat });
      if (error) throw error;
    },
    onSuccess: () => { setName(""); done(); }, onError: onErr,
  });
  const toggle = useMutation({
    mutationFn: async ({ id, checked }: { id: string; checked: boolean }) => {
      const { error } = await supabase.from("shopping_items").update({ checked }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: done, onError: onErr,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("shopping_items").delete().eq("id", id); if (error) throw error; },
    onSuccess: done, onError: onErr,
  });
  const clear = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("shopping_items").delete().eq("checked", true); if (error) throw error; },
    onSuccess: done, onError: onErr,
  });

  return (
    <Page title="Lista de compras" back>
      <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) add.mutate(); }} className="mb-5 space-y-2 rounded-3xl bg-card p-4 shadow-soft">
        <Input aria-label="Producto" placeholder="Ej.: espinacas" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl text-base" />
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger aria-label="Categoría" className="h-12 rounded-xl text-base"><SelectValue /></SelectTrigger>
            <SelectContent>{CATS.map((c) => <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>)}</SelectContent>
          </Select>
          <Button type="submit" className="h-12 rounded-xl px-5 font-bold" disabled={add.isPending}>Agregar</Button>
        </div>
      </form>

      {items.length === 0 ? (
        <Empty>Tu lista está vacía. Agrega lo que necesitas para la semana.</Empty>
      ) : (
        <div className="space-y-5">
          {CATS.map((c) => {
            const list = items.filter((i) => i.category === c.key);
            if (list.length === 0) return null;
            return (
              <section key={c.key}>
                <h2 className="mb-2 font-bold text-muted-foreground">{c.label}</h2>
                <ul className="space-y-2">
                  {list.map((i) => (
                    <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-card p-2 shadow-soft">
                      <button type="button" role="checkbox" aria-checked={i.checked} onClick={() => toggle.mutate({ id: i.id, checked: !i.checked })}
                        className="flex min-w-0 items-center gap-3 p-1 text-left">
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${i.checked ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>
                          {i.checked && <Check className="h-4 w-4" />}
                        </span>
                        <span className={`truncate text-base ${i.checked ? "text-muted-foreground line-through" : ""}`}>{i.name}</span>
                      </button>
                      <button type="button" aria-label={`Eliminar ${i.name}`} onClick={() => remove.mutate(i.id)} className="p-2 text-muted-foreground"><Trash2 className="h-5 w-5" /></button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {items.some((i) => i.checked) && (
            <Button variant="secondary" className="h-12 w-full rounded-xl font-bold" onClick={() => clear.mutate()}>Limpiar comprados</Button>
          )}
        </div>
      )}
    </Page>
  );
}
