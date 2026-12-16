/**
 * Applique le thème (sombre / clair / automatique) du foyer sur <html data-theme>.
 * Automatique : clair de 7h à 19h, sombre le reste du temps.
 */
import { useEffect } from "react";
import { useData } from "@/contexts/DataContext";

function effectiveTheme(theme: "sombre" | "clair" | "auto"): "dark" | "light" {
  if (theme === "clair") return "light";
  if (theme === "sombre") return "dark";
  const h = new Date().getHours();
  return h >= 7 && h < 19 ? "light" : "dark";
}

export default function ThemeApplier() {
  const { data } = useData();
  const theme = data.theme;

  useEffect(() => {
    const apply = () => {
      const t = effectiveTheme(theme);
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem("tobi_theme", t); } catch { /* ignore */ }
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", t === "light" ? "#EEF2F8" : "#0a1628");
    };
    apply();
    const id = window.setInterval(apply, 60_000);
    return () => window.clearInterval(id);
  }, [theme]);

  return null;
}
