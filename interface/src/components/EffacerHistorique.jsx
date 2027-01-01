import { useState } from "react";
import Icone from "./Icone.jsx";

// Deux clics : l'effacement est définitif
export default function EffacerHistorique({ nombre, onEffacer }) {
  const [confirmer, setConfirmer] = useState(false);

  if (!confirmer) {
    return (
      <button className="bouton discret" disabled={nombre === 0} onClick={() => setConfirmer(true)}>
        <Icone nom="corbeille" taille={18} />
        Effacer l'historique
      </button>
    );
  }
  return (
    <div className="confirmation">
      <span>Effacer définitivement {nombre > 1 ? `les ${nombre} lignes` : "la ligne"} ?</span>
      <button
        className="bouton danger"
        onClick={() => {
          onEffacer();
          setConfirmer(false);
        }}
      >
        Effacer
      </button>
      <button className="bouton discret" onClick={() => setConfirmer(false)}>
        Annuler
      </button>
    </div>
  );
}
