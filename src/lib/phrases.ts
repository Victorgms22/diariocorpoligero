const PHRASES = [
  "Cada pequeño paso cuenta. Hoy también.",
  "Escucha a tu cuerpo: te habla con cariño.",
  "No se trata de ser perfecta, sino constante.",
  "Comer con calma también es cuidarte.",
  "Hoy elige lo que te haga sentir bien.",
  "Tu bienestar merece tu atención.",
  "Un vaso de agua más es un regalo para ti.",
  "Celebra lo que lograste, por pequeño que sea.",
  "Respira, sonríe y sigue adelante.",
  "Tú decides cómo cuidarte hoy.",
  "La constancia se construye día a día.",
  "Sé amable contigo, también en los días difíciles.",
  "Organizarte es una forma de quererte.",
  "Hoy es un buen día para empezar de nuevo.",
];
export function phraseOfDay(d: Date = new Date()): string {
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor((d.getTime() - start.getTime()) / 86400000);
  return PHRASES[day % PHRASES.length] ?? PHRASES[0]!;
}
