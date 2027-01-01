import { useEffect, useRef, useState } from "react";
import { detecter } from "../api.js";
import { guiderDevantCamera } from "../detection.js";
import CadreVisage from "./CadreVisage.jsx";
import Icone from "./Icone.jsx";

const FORMAT = 4 / 3; // le même que le viseur : on envoie exactement ce qui est affiché
const LARGEUR_DETECTION = 480; // petite image, pour que la détection suive le mouvement
const PAUSE = 250; // ms entre deux détections
const PAUSE_SANS_API = 3000;

const ERREURS = {
  NotAllowedError: "L'accès à la caméra est refusé. Autorise-la dans ton navigateur, puis réessaie.",
  NotFoundError: "Aucune caméra trouvée. Importe une photo à la place.",
  NotReadableError: "La caméra est déjà utilisée par une autre application.",
};

// Copie l'image affichée dans un fichier JPEG, en mémoire
function photographier(video, largeurMax, qualite) {
  const { videoWidth: l, videoHeight: h } = video;
  const largeur = Math.min(l, h * FORMAT);
  const hauteur = largeur / FORMAT;
  const echelle = Math.min(1, largeurMax / largeur);
  const toile = document.createElement("canvas");
  toile.width = Math.round(largeur * echelle);
  toile.height = Math.round(hauteur * echelle);
  toile
    .getContext("2d")
    .drawImage(
      video, (l - largeur) / 2, (h - hauteur) / 2, largeur, hauteur, 0, 0, toile.width, toile.height,
    );
  return new Promise((finir) => toile.toBlob(finir, "image/jpeg", qualite));
}

export default function Camera({ onPhoto, onFermer }) {
  const video = useRef(null);
  const [prete, setPrete] = useState(false);
  const [erreur, setErreur] = useState("");
  const [detection, setDetection] = useState(undefined); // undefined : pas encore de réponse

  // Allume la caméra, et l'éteint toujours en quittant
  useEffect(() => {
    let flux;
    let quittee = false;
    const eteindre = () => flux?.getTracks().forEach((piste) => piste.stop());

    async function allumer() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Ce navigateur ne donne pas accès à la caméra.");
        }
        flux = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (quittee) return eteindre();
        video.current.srcObject = flux;
        await video.current.play();
        if (!quittee) setPrete(true);
      } catch (e) {
        eteindre();
        if (!quittee) setErreur(ERREURS[e.name] ?? e.message);
      }
    }
    allumer();
    return () => {
      quittee = true;
      eteindre();
    };
  }, []);

  // Envoie une petite image à l'API, attend la réponse, puis recommence
  useEffect(() => {
    if (!prete) return;
    const arret = new AbortController();
    let minuteur;

    async function suivre() {
      let pause = PAUSE;
      if (!document.hidden) {
        const image = await photographier(video.current, LARGEUR_DETECTION, 0.75);
        const trouve = image && (await detecter(image, arret.signal));
        if (arret.signal.aborted) return;
        setDetection(trouve ?? null);
        if (!trouve) pause = PAUSE_SANS_API;
      }
      minuteur = setTimeout(suivre, pause);
    }
    suivre();
    return () => {
      arret.abort();
      clearTimeout(minuteur);
    };
  }, [prete]);

  async function prendre() {
    const image = await photographier(video.current, 1600, 0.92);
    if (image) onPhoto(new File([image], "camera.jpg", { type: "image/jpeg" }));
  }

  if (erreur) {
    return (
      <div className="viseur-message">
        <Icone nom="camera" taille={32} />
        <p role="alert">{erreur}</p>
        <button type="button" className="bouton sur-sombre" onClick={onFermer}>
          Fermer la caméra
        </button>
      </div>
    );
  }

  const aide =
    !prete || detection === undefined
      ? { etat: "attente", texte: prete ? "Recherche d'un visage…" : "Ouverture de la caméra…" }
      : guiderDevantCamera(detection);

  return (
    <>
      {/* Affichée en miroir, comme dans une glace ; la photo prise n'est pas inversée */}
      <div className="miroir">
        <video ref={video} muted playsInline />
        {!detection?.faces.length && <span className="guide" />}
        <CadreVisage detection={detection} />
      </div>
      <p className="viseur-etat" data-etat={aide.etat} role="status">
        {aide.texte}
      </p>
      <div className="viseur-commandes">
        <button type="button" className="bouton sur-sombre" onClick={onFermer}>
          Annuler
        </button>
        <button type="button" className="declencheur" onClick={prendre} disabled={!prete}>
          <Icone nom="camera" />
          Prendre la photo
        </button>
      </div>
    </>
  );
}
