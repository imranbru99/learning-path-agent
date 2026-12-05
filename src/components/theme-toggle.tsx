"use client";

import { useEffect, useState } from "react";
import { btnGhost, btnOnCharcoal } from "@/components/styles";

const KEY = "waymark-theme";

export function ThemeToggle({ tone = "paper" }: { tone?: "paper" | "charcoal" }) {
  const [theme, setTheme] = useState<"light" | "dark" | "unknown">("unknown");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  const label = theme === "unknown" ? "Theme" : theme === "dark" ? "Paper" : "Night";

  return (
    <button type="button" className={tone === "charcoal" ? btnOnCharcoal : btnGhost} onClick={toggle} aria-pressed={theme === "dark"}>
      {label}
    </button>
  );
}
