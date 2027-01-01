import { useEffect, useState } from "react";

// L'adresse choisit la page : « #/historique » ouvre la page "historique".
// Le bouton Précédent du navigateur marche donc, sans bibliothèque en plus.
const lire = () => window.location.hash.replace(/^#\/?/, "");

export function useRoute(pages, accueil) {
  const [route, setRoute] = useState(lire);

  useEffect(() => {
    const suivre = () => setRoute(lire());
    window.addEventListener("hashchange", suivre);
    return () => window.removeEventListener("hashchange", suivre);
  }, []);

  return pages.includes(route) ? route : accueil;
}
