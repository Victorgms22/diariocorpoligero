import { Droplet, Utensils, Cookie, ShoppingBasket, Home, CalendarCheck, Plus, TrendingUp, User } from "lucide-react";

/** Static preview of the app's Inicio screen inside a phone frame. */
export function PhoneMockup() {
  return (
    <div aria-label="Vista previa de la app" role="img" className="mx-auto w-[260px] rounded-[2.5rem] border-[10px] border-foreground/85 bg-background shadow-soft">
      <div className="mx-auto mt-2 h-4 w-20 rounded-full bg-foreground/85" />
      <div className="px-4 pb-3 pt-4 text-left">
        <p className="text-[10px] text-muted-foreground">Martes 1 de diciembre</p>
        <p className="text-lg font-extrabold">¡Hola, María! 🌿</p>
        <p className="mt-2 rounded-xl bg-secondary p-2 text-[11px] font-semibold text-secondary-foreground">“Cada pequeño paso cuenta. Hoy también.”</p>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[{ i: Utensils, v: "3", l: "comidas" }, { i: Droplet, v: "5/8", l: "vasos" }, { i: Cookie, v: "1", l: "antojos" }].map(({ i: I, v, l }) => (
            <div key={l} className="rounded-xl bg-card p-1.5 text-center shadow-soft">
              <I className="mx-auto h-3.5 w-3.5 text-primary" /><p className="text-sm font-extrabold">{v}</p><p className="text-[9px] text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
        {[{ i: Droplet, t: "Agua" }, { i: Cookie, t: "Antojos" }, { i: ShoppingBasket, t: "Lista de compras" }].map(({ i: I, t }) => (
          <div key={t} className="mt-2 flex items-center gap-2 rounded-xl bg-card p-2 shadow-soft">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-primary"><I className="h-4 w-4" /></span>
            <span className="text-xs font-bold">{t}</span>
          </div>
        ))}
      </div>
      <div className="flex items-end justify-around rounded-b-[1.8rem] border-t bg-card px-2 py-2 text-muted-foreground">
        <Home className="h-4 w-4 text-primary" /><CalendarCheck className="h-4 w-4" />
        <span className="-mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground"><Plus className="h-4 w-4" /></span>
        <TrendingUp className="h-4 w-4" /><User className="h-4 w-4" />
      </div>
    </div>
  );
}
