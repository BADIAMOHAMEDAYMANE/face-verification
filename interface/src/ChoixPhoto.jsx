import { useEffect, useState } from "react";

// Les formats acceptés par ton API (etape5.py)
const FORMATS = ["image/jpeg", "image/png", "image/webp"];

export default function ChoixPhoto({ nom, photo, onChoisir }) {
  const [apercu, setApercu] = useState(null); // adresse temporaire de la photo
  const [erreur, setErreur] = useState("");

  function choisir(evenement) {
    const fichier = evenement.target.files[0];
    if (!fichier) return; 
    if (!FORMATS.includes(fichier.type)) {
      setErreur("Format de fichier non supporté");
      onChoisir(null);
      return;
    }

    setErreur("");
    onChoisir(fichier);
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

  return (
    <div className="choix">
      <label>
        {nom}
        <input type="file" accept={FORMATS.join(",")} onChange={choisir} />
      </label>
      {apercu && <img src={apercu} alt={"Aperçu de " + nom} />}
      {erreur && <p role="alert">{erreur}</p>}
    </div>
  );
}
