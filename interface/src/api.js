// Le seul fichier qui parle à ton API (etape5.py)

import { ADRESSE_API, enLigne } from "./mode.js";

const NOMS = { image1: "Photo 1", image2: "Photo 2" };

export async function comparer(photo1, photo2) {
  const formulaire = new FormData();
  formulaire.append("image1", photo1);
  formulaire.append("image2", photo2);

  const reponse = await fetch(ADRESSE_API + "/verify", { method: "POST", body: formulaire });
  const donnees = await reponse.json().catch(() => null); // null si ce n'est pas du JSON

  if (reponse.ok && donnees) return donnees;
  if (reponse.status === 413) throw new Error("Les photos dépassent 10 Mo.");
  if (!donnees) {
    throw new Error(
      enLigne()
        ? "Le serveur ne répond pas. Réessaie dans un instant."
        : "L'API ne répond pas. Vérifie le terminal où tourne Uvicorn.",
    );
  }

  const detail = donnees.detail; // { code, message, image }, comme dans etape5.py
  if (detail?.message) {
    const erreur = new Error((NOMS[detail.image] ? NOMS[detail.image] + " : " : "") + detail.message);
    erreur.photoRefusee = detail.code === "invalid_photo"; // compté dans l'historique
    throw erreur;
  }
  throw new Error("La comparaison a échoué (code " + reponse.status + ").");
}

// Où sont les visages ? Renvoie { width, height, faces }, ou null si on ne peut pas savoir :
// la détection est une aide, son absence ne doit jamais bloquer la comparaison.
export async function detecter(image, signal) {
  const formulaire = new FormData();
  formulaire.append("image", image, "image.jpg");
  try {
    const reponse = await fetch(ADRESSE_API + "/detect", { method: "POST", body: formulaire, signal });
    const donnees = await reponse.json();
    return reponse.ok && Array.isArray(donnees.faces) ? donnees : null;
  } catch {
    return null;
  }
}

// "prete", "sans-detection" (API lancée avant l'ajout de /detect) ou "arretee"
export async function lireEtatApi() {
  try {
    const reponse = await fetch(ADRESSE_API + "/openapi.json"); // FastAPI y décrit ses routes
    const { paths } = await reponse.json();
    if (!reponse.ok || !paths?.["/verify"]) return "arretee";
    return paths["/detect"] ? "prete" : "sans-detection";
  } catch {
    return "arretee";
  }
}
