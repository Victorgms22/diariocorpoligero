import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export function Page({ title, back, children, action }: { title: string; back?: boolean; children: ReactNode; action?: ReactNode }) {
  return (
    <main className="mx-auto max-w-md px-5 pb-32 pt-6">
      <header className="mb-5 flex items-center gap-2">
        {back && (
          <Link to="/inicio" aria-label="Volver" className="-ml-2 rounded-full p-2 text-muted-foreground"><ChevronLeft className="h-6 w-6" /></Link>
        )}
        <h1 className="min-w-0 flex-1 text-2xl font-extrabold">{title}</h1>
        {action}
      </header>
      {children}
    </main>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-3xl border-2 border-dashed p-6 text-center text-muted-foreground">{children}</div>;
}

export const DISCLAIMER = "Esta herramienta es de organización personal y no sustituye la orientación de un profesional de la salud.";
export function Disclaimer() {
  return <p className="mt-8 text-center text-xs text-muted-foreground">{DISCLAIMER}</p>;
}

export function Confetti() {
  const colors = ["var(--primary)", "var(--celebrate)", "var(--accent-foreground)", "var(--secondary-foreground)"];
  return (
    <div aria-hidden>
      {Array.from({ length: 40 }, (_, i) => (
        <span key={i} className="confetti-piece" style={{ left: `${(i * 37) % 100}%`, background: colors[i % 4], animationDelay: `${(i % 10) * 0.08}s` }} />
      ))}
    </div>
  );
}

export function Scale({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} onClick={() => onChange(n)}
          className={`h-11 flex-1 rounded-xl text-lg font-bold ${value === n ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{n}</button>
      ))}
    </div>
  );
}
