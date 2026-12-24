import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import skin from "./appearance.module.css";
export function useAppearance() {
  const [dark, set] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("aenural.appearance");
      set(
        saved
          ? saved === "dark"
          : matchMedia("(prefers-color-scheme: dark)").matches,
      );
    } catch {}
  }, []);
  return {
    theme: dark ? "dark" : "light",
    toggle: (
      <button
        type="button"
        className={skin.toggle}
        aria-label={dark ? "Use light mode" : "Use dark mode"}
        title={dark ? "Use light mode" : "Use dark mode"}
        onClick={() => {
          set(!dark);
          try {
            localStorage.setItem("aenural.appearance", dark ? "light" : "dark");
          } catch {}
        }}
      >
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </button>
    ),
  };
}
