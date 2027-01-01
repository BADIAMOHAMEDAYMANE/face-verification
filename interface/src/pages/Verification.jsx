import { useEffect, useRef, useState } from "react";
import ChoixPhoto from "../ChoixPhoto.jsx";
import Consentement from "../components/Consentement.jsx";
import Icone from "../components/Icone.jsx";
import { enLigne } from "../mode.js";
import Resultat from "../Resultat.jsx";

function Etape({ numero, faite, active, children }) {
  return (
    <li data-faite={faite || undefined} aria-current={active ? "step" : undefined}>
      <span className="etape-numero">
        {faite ? <Icone nom="valide" taille={14} /> : numero}
      </span>
      {children}
    </li>
  );
}

const CONSEILS_EN_LIGNE = {
  arretee: "Le serveur ne répond pas. Réessaie dans un instant.",
};
const CONSEILS_LOCAUX = {
  arretee: "L'API est arrêtée. Lance « uvicorn etape5:app » à la racine du projet.",
  "sans-detection":
    "L'API tourne avec une ancienne version : relance Uvicorn pour activer la détection des visages.",
};

export default function Verification({ verification, etatApi }) {
  const {
    photo1, setPhoto1, photo2, setPhoto2, resultat, erreur, enCours, lancer, recommencer,
    accord, changerAccord,
  } = verification;
  const conseil = (enLigne() ? CONSEILS_EN_LIGNE : CONSEILS_LOCAUX)[etatApi];
  const [camera, setCamera] = useState(null); // 1, 2 ou null : une seule caméra à la fois
  const issue = useRef(null);

  const ouvrir = (numero) => (ouverte) =>
    setCamera((actuelle) => (ouverte ? numero : actuelle === numero ? null : actuelle));

  useEffect(() => {
    if (resultat || erreur) issue.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [resultat, erreur]);

  return (
    <>
      <p className="introduction">
        Ajoute deux photos, fournies avec l'accord des personnes, puis lance la comparaison.
      </p>
      <ol className="etapes">
        <Etape numero={1} faite={photo1} active={!photo1}>1re photo</Etape>
        <Etape numero={2} faite={photo2} active={photo1 && !photo2}>2e photo</Etape>
        <Etape numero={3} faite={resultat} active={photo1 && photo2 && !resultat}>Résultat</Etape>
      </ol>
      {conseil && (
        <p className="conseil">
          <Icone nom="attention" />
          {conseil}
        </p>
      )}

      {enLigne() && (
        <Consentement
          accord={accord}
          disabled={enCours}
          onChanger={(donne) => {
            setCamera(null); // éteint la caméra si la personne retire son accord
            changerAccord(donne);
          }}
        />
      )}

      <fieldset className="photos" data-camera={camera ?? undefined} disabled={enCours || !accord}>
        <ChoixPhoto
          nom="Photo 1"
          photo={photo1}
          onChoisir={setPhoto1}
          camera={camera === 1}
          onCamera={ouvrir(1)}
          enCours={enCours}
          bloque={!accord}
        />
        <ChoixPhoto
          nom="Photo 2"
          photo={photo2}
          onChoisir={setPhoto2}
          camera={camera === 2}
          onCamera={ouvrir(2)}
          enCours={enCours}
          bloque={!accord}
        />
      </fieldset>

      <div className="lancement">
        <button
          className="bouton principal"
          onClick={lancer}
          disabled={!photo1 || !photo2 || enCours}
        >
          {enCours && <span className="rotation" aria-hidden="true" />}
          {enCours ? "Comparaison en cours…" : "Comparer"}
        </button>
        {(photo1 || photo2) && !enCours && (
          <button className="bouton discret" onClick={recommencer}>
            <Icone nom="recommencer" taille={18} />
            Recommencer
          </button>
        )}
        <p>
          <Icone nom="cadenas" taille={18} />
          Les photos sont gardées en mémoire le temps du calcul, jamais enregistrées.
        </p>
      </div>

      <div ref={issue} className="issue" aria-live="polite">
        {erreur && (
          <div className="issue-erreur">
            <Icone nom="attention" />
            <p role="alert">{erreur}</p>
          </div>
        )}
        {resultat && <Resultat resultat={resultat} />}
      </div>
    </>
  );
}
