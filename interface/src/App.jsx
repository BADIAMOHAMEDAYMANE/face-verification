import { useEffect, useState } from "react";
import ChoixPhoto from "./ChoixPhoto.jsx";
import Resultat from "./Resultat.jsx";
import { comparer } from "./api.js";

export default function App() {
  // useState garde une valeur. Quand elle change, React met la page à jour.
  const [photo1, setPhoto1] = useState(null);
  const [photo2, setPhoto2] = useState(null);
  const [resultat, setResultat] = useState(null);
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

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
      setResultat(await comparer(photo1, photo2));
    } catch (e) {
      setErreur(e.message);
    }
    setEnCours(false);
  }

  return (
    <main>
      <h1>Comparer deux visages</h1>
      <p>Choisis deux photos, fournies avec l'accord des personnes.</p>

      <fieldset className="photos" disabled={enCours}>
        <ChoixPhoto nom="Photo 1" photo={photo1} onChoisir={setPhoto1} />
        <ChoixPhoto nom="Photo 2" photo={photo2} onChoisir={setPhoto2} />
      </fieldset>

      <button onClick={lancer} disabled={!photo1 || !photo2 || enCours}>
        {enCours ? "Comparaison en cours…" : "Comparer"}
      </button>
      {erreur && <p role="alert">{erreur}</p>}
      {resultat && <Resultat resultat={resultat} />}
    </main>
  );
}
