import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeMode = "light" | "dark" | "system";
const modes: { id: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { id: "light", label: "Light theme", Icon: Sun },
  { id: "dark", label: "Dark theme", Icon: Moon },
  { id: "system", label: "Use device theme", Icon: Monitor },
];

function applyTheme(mode: ThemeMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.themeMode = mode;
}

export function ThemeToggle() {
  // System is the default and always has a visible selected marker on first render.
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const initial: ThemeMode = saved === "light" || saved === "dark" ? saved : "system";
    setMode(initial);
    applyTheme(initial);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if ((localStorage.getItem("theme") || "system") === "system") applyTheme("system");
    };
    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  const chooseMode = (next: ThemeMode) => {
    localStorage.setItem("theme", next);
    setMode(next);
    applyTheme(next);
  };

  return (
    <div role="group" aria-label="Color theme" className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-full border border-border bg-muted/70 p-0.5">
      {modes.map(({ id, label, Icon }) => {
        const selected = mode === id;
        return (
          <button key={id} type="button" aria-label={label} aria-pressed={selected} title={label}
            onClick={() => chooseMode(id)}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
              selected ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
            }`}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
