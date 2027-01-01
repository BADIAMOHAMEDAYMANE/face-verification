import { useState } from "react";
import EffacerHistorique from "../components/EffacerHistorique.jsx";
import ListeVerifications from "../components/ListeVerifications.jsx";
import { CLES, compter, DECISIONS } from "../decisions.js";

export default function Historique({ verifications, exemple, onEffacer }) {
  const [filtre, setFiltre] = useState(null); // null : tout afficher
  const comptes = compter(verifications);
  const visibles = filtre ? verifications.filter((v) => v.decision === filtre) : verifications;

  return (
    <>
      <p className="introduction">
        Date, décision et score de chaque vérification, gardés dans ce navigateur. Aucune photo n'est
        conservée.
      </p>
      <div className="entete-page">
        <div className="segments" role="group" aria-label="Filtrer par décision">
          <button aria-pressed={!filtre} onClick={() => setFiltre(null)}>
            Toutes ({verifications.length})
          </button>
          {CLES.map((cle) => (
            <button key={cle} aria-pressed={filtre === cle} onClick={() => setFiltre(cle)}>
              {DECISIONS[cle].pluriel} ({comptes[cle]})
            </button>
          ))}
        </div>
        {!exemple && <EffacerHistorique nombre={verifications.length} onEffacer={onEffacer} />}
      </div>
      <section className="carte">
        {visibles.length > 0 ? (
          <ListeVerifications verifications={visibles} />
        ) : (
          <div className="vide">
            <p>
              {filtre ? "Aucune vérification avec cette décision." : "Aucune vérification enregistrée."}
            </p>
            <a className="bouton" href="#/verification">
              Faire une vérification
            </a>
          </div>
        )}
      </section>
    </>
  );
}
