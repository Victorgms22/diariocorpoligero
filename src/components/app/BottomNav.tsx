import { Link } from "@tanstack/react-router";
import { Home, CalendarCheck, Plus, TrendingUp, User } from "lucide-react";

const item = "flex flex-1 flex-col items-center gap-1 py-2 text-xs font-semibold text-muted-foreground";
const active = { className: "text-primary" };

export function BottomNav() {
  return (
    <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-md items-end px-2">
        <Link to="/inicio" className={item} activeProps={active}><Home className="h-6 w-6" />Inicio</Link>
        <Link to="/plan" className={item} activeProps={active}><CalendarCheck className="h-6 w-6" />Plan</Link>
        <Link to="/registrar" className="flex flex-1 flex-col items-center gap-1 pb-2 text-xs font-semibold text-primary" aria-label="Registrar">
          <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft ring-4 ring-background">
            <Plus className="h-7 w-7" />
          </span>
          Registrar
        </Link>
        <Link to="/progreso" className={item} activeProps={active}><TrendingUp className="h-6 w-6" />Progreso</Link>
        <Link to="/perfil" className={item} activeProps={active}><User className="h-6 w-6" />Perfil</Link>
      </div>
    </nav>
  );
}
