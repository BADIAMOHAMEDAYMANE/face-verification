import { useEffect, useState } from "react";
import { detecter } from "./api.js";
import CadreVisage from "./components/CadreVisage.jsx";
import Camera from "./components/Camera.jsx";
import Icone from "./components/Icone.jsx";
import { decrireDetection } from "./detection.js";

// Les formats acceptés par ton API (etape5.py)
const FORMATS = ["image/jpeg", "image/png", "image/webp"];

export default function ChoixPhoto({
  nom,
  photo,
  onChoisir,
  camera = false, // la caméra est-elle ouverte dans ce viseur ?
  onCamera = () => {},
  enCours = false,
  bloque = false, // en ligne, tant que la personne n'a pas donné son accord
}) {
  const [apercu, setApercu] = useState(null); // adresse temporaire de la photo
  const [erreur, setErreur] = useState("");
  const [detection, setDetection] = useState(undefined); // undefined : réponse attendue
  const [survol, setSurvol] = useState(false); // un fichier est glissé au-dessus

  function recevoir(fichier) {
    if (!fichier) return;
    onCamera(false);
    if (!FORMATS.includes(fichier.type)) {
      setErreur("Format non accepté. Choisis une photo JPEG, PNG ou WebP.");
      onChoisir(null);
      return;
    }

    setErreur("");
    onChoisir(fichier);
  }

  function choisir(evenement) {
    const fichier = evenement.target.files[0];
    recevoir(fichier);
    evenement.target.value = ""; // permet de rechoisir le même fichier
  }

  function deposer(evenement) {
    evenement.preventDefault();
    setSurvol(false);
    if (!enCours && !bloque) recevoir(evenement.dataTransfer.files[0]);
  }

  // À chaque nouvelle photo : crée une adresse en mémoire, puis la libère
  useEffect(() => {
    if (!photo) return;
    const adresse = URL.createObjectURL(photo);
    setApercu(adresse);
    return () => {
      URL.revokeObjectURL(adresse);
      setApercu(null);
    };
  }, [photo]);

  // Et demande à l'API où est le visage, avant même la comparaison
  useEffect(() => {
    setDetection(undefined);
    if (!photo) return;
    const arret = new AbortController();
    detecter(photo, arret.signal).then((trouve) => {
      if (!arret.signal.aborted) setDetection(trouve);
    });
    return () => arret.abort();
  }, [photo]);

  const etat =
    detection === undefined
      ? { etat: "attente", texte: "Recherche d'un visage…" }
      : decrireDetection(detection);

  return (
    <section className="choix" data-camera={camera || undefined}>
      <h2>{nom}</h2>
      <div
        className="viseur"
        data-survol={survol || undefined}
        data-encours={(enCours && Boolean(photo)) || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={deposer}
      >
        {camera && <Camera onPhoto={recevoir} onFermer={() => onCamera(false)} />}
        {!camera && apercu && (
          <>
            <img src={apercu} alt={"Aperçu de " + nom} />
            <CadreVisage detection={detection} />
            <p className="viseur-etat" data-etat={etat.etat} role="status">
              {etat.texte}
            </p>
          </>
        )}
        {!camera && !apercu && (
          <div className="viseur-message">
            <span className="guide" />
            <p>Un seul visage, de face, bien éclairé</p>
          </div>
        )}
      </div>

      <div className="choix-actions">
        <label className="bouton">
          <Icone nom="importer" taille={18} />
          Importer
          <input type="file" aria-label={nom} accept={FORMATS.join(",")} onChange={choisir} />
        </label>
        {!camera && (
          <button type="button" className="bouton" onClick={() => onCamera(true)}>
            <Icone nom="camera" taille={18} />
            {photo ? "Reprendre avec la caméra" : "Utiliser la caméra"}
          </button>
        )}
        {photo && !camera && (
          <button type="button" className="bouton discret" onClick={() => onChoisir(null)}>
            Retirer
          </button>
        )}
      </div>
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
    </section>
  );
}
