import { useEffect, useState } from "react";
import { comparer } from "../api.js";
import { enLigne } from "../mode.js";

// Les deux photos, la comparaison et son résultat. Placé dans App : changer de page
// ne fait pas perdre les photos choisies.
export function useVerification(onTerminee) {
  const [photo1, setPhoto1] = useState(null);
  const [photo2, setPhoto2] = useState(null);
  const [resultat, setResultat] = useState(null);
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  // Sur ton Mac, les photos n'en sortent pas : l'accord n'est demandé qu'en ligne
  const [accord, setAccord] = useState(!enLigne());

  // Une nouvelle photo rend l'ancien résultat faux : on l'efface
  useEffect(() => {
    setResultat(null);
    setErreur("");
  }, [photo1, photo2]);

  async function lancer() {
    setResultat(null);
    setErreur("");
    setEnCours(true);
    try {
      const reponse = await comparer(photo1, photo2);
      setResultat(reponse);
      onTerminee({
        decision: reponse.same_person ? "identique" : "differente",
        score: reponse.similarity,
        seuil: reponse.threshold,
      });
    } catch (e) {
      setErreur(e.message);
      // Une API arrêtée n'est pas une vérification : on ne compte que les photos refusées
      if (e.photoRefusee) onTerminee({ decision: "refusee", motif: e.message });
    }
    setEnCours(false);
  }

  function recommencer() {
    setPhoto1(null);
    setPhoto2(null);
  }

  function changerAccord(donne) {
    setAccord(donne);
    if (!donne) recommencer();
  }

  return {
    accord, changerAccord,
    photo1, setPhoto1, photo2, setPhoto2, resultat, erreur, enCours, lancer, recommencer,
  };
}
