import { format } from "date-fns";
import { es } from "date-fns/locale";

export function toDateStr(d: Date): string {
  return format(d, "yyyy-MM-dd");
}
export function todayStr(): string {
  return toDateStr(new Date());
}
export function prettyDate(d: Date): string {
  const s = format(d, "EEEE d 'de' MMMM", { locale: es });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function shortDate(dateStr: string): string {
  return format(new Date(dateStr + "T12:00:00"), "d MMM", { locale: es });
}

/** Consecutive days with at least one entry, ending today (or yesterday if today is still empty). */
export function computeStreak(activeDays: Set<string>, today: Date = new Date()): number {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  if (!activeDays.has(toDateStr(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (activeDays.has(toDateStr(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** Monday 00:00 of the week containing `d`. */
export function startOfWeekMonday(d: Date = new Date()): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (r.getDay() + 6) % 7;
  r.setDate(r.getDate() - diff);
  return r;
}
