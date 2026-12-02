import { useEffect, useRef } from "react";
import { CAKTO_UPSELL_HTML } from "@/lib/cakto-upsell";

/** Injects the Cakto upsell HTML and re-creates each <script> so it actually runs. The page URL (with Cakto's query string) is left untouched for the script to read. */
export function CaktoUpsellButtons() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = CAKTO_UPSELL_HTML;
    el.querySelectorAll("script").forEach((old) => {
      const s = document.createElement("script");
      for (const attr of Array.from(old.attributes)) s.setAttribute(attr.name, attr.value);
      if (old.src) s.src = old.src;
      s.text = old.textContent ?? "";
      old.replaceWith(s);
    });
    return () => { el.innerHTML = ""; };
  }, []);
  return <div ref={ref} data-testid="cakto-upsell" className="min-h-4" />;
}
