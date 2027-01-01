import { useEffect, useState } from "react";
import { DECISIONS } from "../decisions.js";

// Gardé seulement dans ce navigateur. On y met la date, la décision et le score :
// jamais de photo, d'embedding ni de nom de fichier.
export const CLE = "fv.historique";
const MAXIMUM = 500;

function lire() {
  try {
    const lignes = JSON.parse(localStorage.getItem(CLE));
    return Array.isArray(lignes) ? lignes.filter((v) => DECISIONS[v?.decision]) : [];
  } catch {
    return []; // contenu illisible : on repart d'un historique vide
  }
}

export function useHistorique() {
  const [historique, setHistorique] = useState(lire);

  useEffect(() => {
    try {
      localStorage.setItem(CLE, JSON.stringify(historique));
    } catch {
      // Stockage plein ou bloqué : l'historique reste visible jusqu'à la fermeture de la page
    }
  }, [historique]);

  const ajouter = (verification) =>
    setHistorique((avant) =>
      [
        { id: Date.now() + "-" + avant.length, date: new Date().toISOString(), ...verification },
        ...avant,
      ].slice(0, MAXIMUM),
    );

  return { historique, ajouter, effacer: () => setHistorique([]) };
}
