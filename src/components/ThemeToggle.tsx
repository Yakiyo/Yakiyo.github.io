import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const systemLight = matchMedia("(prefers-color-scheme: light)");

function hasSavedTheme(): boolean {
  try {
    return localStorage.getItem("theme") !== null;
  } catch {
    return false;
  }
}

export function ThemeToggle() {
  // index.html has already set the starting theme.
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme as Theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Follow the system until the visitor picks a theme themselves.
  useEffect(() => {
    const follow = () => {
      if (!hasSavedTheme()) setTheme(systemLight.matches ? "light" : "dark");
    };
    systemLight.addEventListener("change", follow);
    return () => systemLight.removeEventListener("change", follow);
  }, []);

  const next: Theme = theme === "light" ? "dark" : "light";

  const toggle = () => {
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the choice then lasts for this visit only.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      className="grid size-9 cursor-pointer place-items-center rounded-lg border border-line hover:border-soft hover:text-ink"
    >
      {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
