import { useEffect, useState } from "react";
import { lireEtatApi } from "../api.js";

const INTERVALLE = 15_000;

export function useEtatApi() {
  const [etat, setEtat] = useState("inconnu");

  useEffect(() => {
    let actif = true;
    const verifier = async () => {
      if (document.hidden) return;
      const nouvel = await lireEtatApi();
      if (actif) setEtat(nouvel);
    };
    verifier();
    const minuteur = setInterval(verifier, INTERVALLE);
    window.addEventListener("focus", verifier);
    return () => {
      actif = false;
      clearInterval(minuteur);
      window.removeEventListener("focus", verifier);
    };
  }, []);

  return etat;
}
