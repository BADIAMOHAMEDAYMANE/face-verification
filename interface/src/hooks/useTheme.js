import { useEffect, useState } from "react";

const CLE = "fv.theme";
const themeDuSysteme = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "sombre" : "clair";

export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem(CLE) ?? themeDuSysteme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function basculer() {
    const suivant = theme === "sombre" ? "clair" : "sombre";
    localStorage.setItem(CLE, suivant);
    setTheme(suivant);
  }

  return [theme, basculer];
}
